// Firebase ID-token authorizer for the Cooki API Gateway (REST, TOKEN type).
//
// Verifies the Firebase ID token the client sends as `Authorization: Bearer <jwt>`
// and, on success, returns an IAM Allow policy with the verified uid in the
// context (downstream Lambdas read event.requestContext.authorizer.uid). On any
// failure it throws "Unauthorized" so the gateway returns 401.
//
// Zero dependencies — verification only needs Google's public certs + the project
// id, so there is no Firebase service-account secret anywhere in the gateway.

import https from 'node:https';
import crypto from 'node:crypto';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID;
const ISSUER = `https://securetoken.google.com/${PROJECT_ID}`;
const CERT_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

// Google rotates these certs; cache them across warm invocations until their
// Cache-Control max-age expires.
let certCache = { certs: null, expiresAt: 0 };

function fetchCerts() {
  return new Promise((resolve, reject) => {
    https
      .get(CERT_URL, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            const certs = JSON.parse(data);
            let maxAge = 3600;
            const cc = res.headers['cache-control'];
            if (cc) {
              const m = /max-age=(\d+)/.exec(cc);
              if (m) maxAge = parseInt(m[1], 10);
            }
            resolve({ certs, maxAge });
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

async function getCerts() {
  if (certCache.certs && Date.now() < certCache.expiresAt) return certCache.certs;
  const { certs, maxAge } = await fetchCerts();
  certCache = { certs, expiresAt: Date.now() + maxAge * 1000 };
  return certs;
}

function decodeSegment(seg) {
  return JSON.parse(Buffer.from(seg, 'base64url').toString('utf8'));
}

async function verifyToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('malformed token');
  const [headerB64, payloadB64, signatureB64] = parts;

  const header = decodeSegment(headerB64);
  const payload = decodeSegment(payloadB64);

  if (header.alg !== 'RS256') throw new Error('unexpected alg');

  const certs = await getCerts();
  const certPem = certs[header.kid];
  if (!certPem) throw new Error('unknown key id');

  // Google publishes X.509 *certificates*; pull the public key out of the cert
  // (OpenSSL won't verify against a certificate PEM directly) and check the RS256
  // signature over `header.payload`.
  const publicKey = new crypto.X509Certificate(certPem).publicKey;
  const valid = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`),
    publicKey,
    Buffer.from(signatureB64, 'base64url')
  );
  if (!valid) throw new Error('bad signature');

  // Standard Firebase ID-token claim checks.
  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= now) throw new Error('expired');
  if (typeof payload.iat !== 'number' || payload.iat > now + 300) throw new Error('bad iat');
  if (payload.aud !== PROJECT_ID) throw new Error('bad audience');
  if (payload.iss !== ISSUER) throw new Error('bad issuer');
  if (!payload.sub || typeof payload.sub !== 'string') throw new Error('no subject');

  return payload;
}

function allowPolicy(uid, email, resource) {
  return {
    principalId: uid,
    policyDocument: {
      Version: '2012-10-17',
      Statement: [
        { Action: 'execute-api:Invoke', Effect: 'Allow', Resource: resource },
      ],
    },
    context: { uid, email: email || '' },
  };
}

export const handler = async (event) => {
  const authHeader = event.authorizationToken || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : authHeader.trim();

  if (!PROJECT_ID) {
    // Misconfiguration — fail closed.
    throw new Error('Unauthorized');
  }

  try {
    const claims = await verifyToken(token);
    // Wildcard resource (whole stage) so the cached policy is reusable across
    // every route/method for this token.
    const [arnPrefix] = event.methodArn.split('/');
    const stage = event.methodArn.split('/')[1];
    const resource = `${arnPrefix}/${stage}/*`;
    return allowPolicy(claims.sub, claims.email, resource);
  } catch (e) {
    console.log(`Token verification failed: ${e.message}`);
    // Signals a 401 to API Gateway.
    throw new Error('Unauthorized');
  }
};
