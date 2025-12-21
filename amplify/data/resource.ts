import { type ClientSchema, a, defineData } from '@aws-amplify/backend';
import { generateMessage } from '../functions/generate-message/resource';

const schema = a.schema({
  Contact: a
    .model({
      name: a.string().required(),
      relationshipTag: a.string().required(), // friend, family, coworker, etc.
      preferredCadence: a.enum(['weekly', 'monthly', 'quarterly', 'yearly']),
      lastContactedAt: a.datetime(),
      notes: a.string(), // life context notes
      imageKey: a.string(), // S3 key for profile image
      interactions: a.hasMany('Interaction', 'contactId'),
      createdAt: a.datetime(),
      updatedAt: a.datetime(),
    })
    .authorization((allow) => [allow.owner()]),

  Interaction: a
    .model({
      contactId: a.id().required(),
      contact: a.belongsTo('Contact', 'contactId'),
      interactionDate: a.datetime().required(),
      notes: a.string(), // optional breadcrumb note
      createdAt: a.datetime(),
    })
    .authorization((allow) => [allow.owner()])
    .secondaryIndexes((index) => [index('contactId')]),

  generateMessage: a
    .query()
    .arguments({
      contactId: a.string().required(),
    })
    .returns(
      a.customType({
        message: a.string().required(),
        contactName: a.string().required(),
      })
    )
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(generateMessage)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});

// return <ul>{todos.map(todo => <li key={todo.id}>{todo.content}</li>)}</ul>
