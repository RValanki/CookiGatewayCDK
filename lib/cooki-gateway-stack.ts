import * as cdk from 'aws-cdk-lib';
import * as path from 'path';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { FIREBASE_PROJECT_ID } from '../config/constants';
import { addReceiptRoutes } from './routes/receipt.routes';
import { addFoodAnalysisRoutes } from './routes/food-analysis.routes';
import { addTextReceiptRoutes } from './routes/text-receipt.routes';
import { addAmendFoodRoutes } from './routes/food-amend.routes';
import { addRecipeImportRoutes } from './routes/recipe-import.routes';

export class CookiGatewayStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const api = new apigateway.RestApi(this, 'CookiApi', {
      restApiName: 'Cooki API',
      deployOptions: {
        stageName: 'prod',
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
      binaryMediaTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    });

    // -----------------------------
    // Firebase ID-token authorizer
    // -----------------------------
    // Zero-dependency Node Lambda that verifies the `Authorization: Bearer <jwt>`
    // Firebase token and injects the verified uid into the request context. Every
    // route below is gated by it — there is no unauthenticated path to any Lambda.
    const authorizerFn = new lambda.Function(this, 'FirebaseAuthorizer', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/authorizer')),
      timeout: cdk.Duration.seconds(10),
      memorySize: 128,
      environment: {
        FIREBASE_PROJECT_ID,
      },
    });

    const authorizer = new apigateway.TokenAuthorizer(this, 'FirebaseTokenAuthorizer', {
      handler: authorizerFn,
      identitySource: apigateway.IdentitySource.header('Authorization'),
      // Cache an Allow/Deny per token so repeat calls don't re-verify every time.
      resultsCacheTtl: cdk.Duration.minutes(5),
    });

    // Routes — all authenticated.
    addReceiptRoutes(api, authorizer);
    addFoodAnalysisRoutes(api, authorizer);
    addTextReceiptRoutes(api, authorizer);
    addAmendFoodRoutes(api, authorizer);
    addRecipeImportRoutes(api, authorizer);
  }
}
