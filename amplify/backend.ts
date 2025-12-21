import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { storage } from './storage/resource';
import { generateMessage } from './functions/generate-message/resource';
import { Function } from 'aws-cdk-lib/aws-lambda';
import { PolicyStatement, Effect } from 'aws-cdk-lib/aws-iam';

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  auth,
  data,
  storage,
  generateMessage,
});

// Add permissions to the function
const underlyingFunction = backend.generateMessage.resources.lambda as Function;

// Add Bedrock permissions
underlyingFunction.addToRolePolicy(
  new PolicyStatement({
    effect: Effect.ALLOW,
    actions: ['bedrock:InvokeModel', 'bedrock:InvokeModelWithResponseStream'],
    resources: ['*'],
  })
);

// Add DynamoDB permissions
underlyingFunction.addToRolePolicy(
  new PolicyStatement({
    effect: Effect.ALLOW,
    actions: ['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:Scan'],
    resources: [
      backend.data.resources.tables['Contact'].tableArn,
      backend.data.resources.tables['Interaction'].tableArn,
      `${backend.data.resources.tables['Interaction'].tableArn}/index/*`,
    ],
  })
);

// Add environment variables
underlyingFunction.addEnvironment(
  'CONTACT_TABLE_NAME',
  backend.data.resources.tables['Contact'].tableName
);
underlyingFunction.addEnvironment(
  'INTERACTION_TABLE_NAME',
  backend.data.resources.tables['Interaction'].tableName
);

// Override Cognito UserPool password policy for relaxed requirements
const { cfnUserPool } = backend.auth.resources.cfnResources;
cfnUserPool.policies = {
  passwordPolicy: {
    minimumLength: 6,
    requireLowercase: false,
    requireNumbers: false,
    requireSymbols: false,
    requireUppercase: false,
    temporaryPasswordValidityDays: 7,
  },
};
