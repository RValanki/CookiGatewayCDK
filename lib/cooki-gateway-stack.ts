import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { addReceiptRoutes } from './routes/receipt.routes';
import { addFoodAnalysisRoutes } from './routes/food-analysis.routes';

export class CookiGatewayStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Create the API Gateway
    const api = new apigateway.RestApi(this, 'CookiApi', {
      restApiName: 'Cooki API',
      deployOptions: {
        stageName: 'prod',
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
      // Add binary media types
      binaryMediaTypes: ['application/pdf', 'image/jpeg', 'image/png']
    });

    // Add routes
    addReceiptRoutes(api);
    addFoodAnalysisRoutes(api);
  }
}
