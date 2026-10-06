import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { services } from '../../config/services';

export function addFoodAnalysisRoutes(
  api: apigateway.RestApi,
  authorizer: apigateway.IAuthorizer
) {
  const foodAnalysisLambda = lambda.Function.fromFunctionArn(
    api,
    'FoodAnalysisLambda',
    services.foodAnalysis.lambdaArn
  );

  const resource = api.root.addResource(services.foodAnalysis.path);
  resource.addMethod(
    services.foodAnalysis.method,
    new apigateway.LambdaIntegration(foodAnalysisLambda),
    {
      authorizer,
      authorizationType: apigateway.AuthorizationType.CUSTOM,
    }
  );
}
