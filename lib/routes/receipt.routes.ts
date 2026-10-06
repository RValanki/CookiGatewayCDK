import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { services } from '../../config/services';

export function addReceiptRoutes(
  api: apigateway.RestApi,
  authorizer: apigateway.IAuthorizer
) {
  const receiptLambda = lambda.Function.fromFunctionArn(
    api,
    'ReceiptLambda',
    services.receipt.lambdaArn
  );

  const resource = api.root.addResource(services.receipt.path);
  resource.addMethod(
    services.receipt.method,
    new apigateway.LambdaIntegration(receiptLambda),
    {
      authorizer,
      authorizationType: apigateway.AuthorizationType.CUSTOM,
    }
  );
}
