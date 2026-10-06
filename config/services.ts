export const services = {
  receipt: {
    lambdaArn:
      'arn:aws:lambda:ap-southeast-2:723402273002:function:ReceiptLambdaStack-ReceiptLambdaB8C5D4F4-e3LXfgrVRBVO',
    path: 'parse-receipt',
    method: 'POST',
  },
  foodAnalysis: {
    lambdaArn:
      'arn:aws:lambda:ap-southeast-2:723402273002:function:FoodAnalysisStack-FoodAnalysisLambda247FD477-J414YX8P1bYT',
    path: 'analyze-food',
    method: 'POST',
  },
  textReceipt: {
    lambdaArn:
      'arn:aws:lambda:ap-southeast-2:723402273002:function:ReceiptLambdaStack-TextReceiptLambda4A57F0D6-nfeDhzPByib4',
    path: 'parse-text-receipt',
    method: 'POST',
  },
  amendFood: {
    lambdaArn:
      'arn:aws:lambda:ap-southeast-2:723402273002:function:FoodAnalysisStack-AmendFoodLambda61C7155D-H2r80Y8ukowd',
    path: 'amend-food',
    method: 'POST',
  },
  // Recipe-import producer (RecipeEnqueue). Returns 202 and drops the job on SQS;
  // the worker processes it async and delivers the result via a Firestore event.
  recipeImport: {
    lambdaArn:
      'arn:aws:lambda:ap-southeast-2:723402273002:function:RecipeStack-RecipeEnqueue80DF59AC-lwU9r1aBGPPU',
    path: 'recipes',
    method: 'POST',
  },
  // Add new services to onboard to gateway here
};