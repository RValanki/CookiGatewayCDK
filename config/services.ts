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
  // Add new services to onboard to gateway here
};
