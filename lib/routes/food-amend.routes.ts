import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { services } from '../../config/services';

export function addAmendFoodRoutes(
  api: apigateway.RestApi,
  authorizer: apigateway.IAuthorizer
) {
  const amendFoodLambda = lambda.Function.fromFunctionArn(
    api,
    'AmendFoodLambda',
    services.amendFood.lambdaArn
  );

  const resource = api.root.addResource(services.amendFood.path);
  resource.addMethod(
    services.amendFood.method,
    new apigateway.LambdaIntegration(amendFoodLambda),
    {
      authorizer,
      authorizationType: apigateway.AuthorizationType.CUSTOM,
    }
  );
}
