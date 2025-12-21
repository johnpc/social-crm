import { defineFunction } from '@aws-amplify/backend';

export const generateMessage = defineFunction({
  name: 'generate-message',
  entry: './handler.ts',
  timeoutSeconds: 30,
  resourceGroupName: 'data',
});
