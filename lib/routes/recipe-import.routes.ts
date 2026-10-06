import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { services } from '../../config/services';

// POST /recipes/import — authenticated. Hits the RecipeEnqueue producer Lambda,
// which validates, drops the job on SQS and returns 202. The heavy import runs in
// the worker Lambda; the result is delivered to the client via a Firestore event.
export function addRecipeImportRoutes(
  api: apigateway.RestApi,
  authorizer: apigateway.IAuthorizer
) {
  const recipeEnqueueLambda = lambda.Function.fromFunctionArn(
    api,
    'RecipeEnqueueLambda',
    services.recipeImport.lambdaArn
  );

  // services.recipeImport.path is the top segment ("recipes"); the action lives
  // under it as /recipes/import.
  const recipes = api.root.addResource(services.recipeImport.path);
  const importResource = recipes.addResource('import');

  importResource.addMethod(
    services.recipeImport.method,
    new apigateway.LambdaIntegration(recipeEnqueueLambda),
    {
      authorizer,
      authorizationType: apigateway.AuthorizationType.CUSTOM,
    }
  );
}
