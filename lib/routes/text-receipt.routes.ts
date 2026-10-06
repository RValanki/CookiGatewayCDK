import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { services } from '../../config/services';

export function addTextReceiptRoutes(
  api: apigateway.RestApi,
  authorizer: apigateway.IAuthorizer
) {
  const textReceiptLambda = lambda.Function.fromFunctionArn(
    api,
    'TextReceiptLambda',
    services.textReceipt.lambdaArn
  );

  const resource = api.root.addResource(services.textReceipt.path);
  resource.addMethod(
    services.textReceipt.method,
    new apigateway.LambdaIntegration(textReceiptLambda),
    {
      authorizer,
      authorizationType: apigateway.AuthorizationType.CUSTOM,
    }
  );
}
