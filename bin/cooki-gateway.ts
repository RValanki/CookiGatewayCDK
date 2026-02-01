import * as cdk from 'aws-cdk-lib';
import { PROD_ACCOUNT_ID, PROD_REGION } from '../config/constants';
import { CookiGatewayStack } from '../lib/cooki-gateway-stack';

const app = new cdk.App();

new CookiGatewayStack(app, 'CookiGatewayStack', {
  env: {
    account: PROD_ACCOUNT_ID,
    region: PROD_REGION,
  },
});
