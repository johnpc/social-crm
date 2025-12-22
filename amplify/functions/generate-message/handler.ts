import type { Schema } from '../../data/resource';
import { Agent, tool } from '@strands-agents/sdk';
import { z } from 'zod';
import {
  DynamoDBClient,
  GetItemCommand,
  QueryCommand,
  AttributeValue,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION });

type Handler = Schema['generateMessage']['functionHandler'];

const SYSTEM_PROMPT = `Generate ONLY the message text to send to a friend. No explanations, no quotes, no extra text.

The message should:
- Be 1-2 sentences maximum
- Sound completely natural and casual
- Always include a specific topic or activity, never generic "how are you"
- Can reference their notes or recent interactions if relevant
- NEVER make up fake details not provided in the tools

Examples of good messages:
- "Wanted to give you an update on my new job!"
- "Any chance you're free for coffee this weekend?"
- "How did your presentation go?"
- "Thinking of trying that new restaurant - want to join?"

Examples of bad messages:
- "How are you?" (too generic)
- "Hope you're doing well" (no topic)
- Anything with quotes around it
- Multiple paragraphs

Return ONLY the message text, nothing else.`;

export const handler: Handler = async (event) => {
  const { contactId } = event.arguments;

  try {
    // Get contact and interactions data
    const contactData = await getContactWithInteractions(contactId);

    if (!contactData.contact) {
      throw new Error('Contact not found');
    }

    // Create tools for the agent
    const tools = [
      tool({
        name: 'get_contact_info',
        description: 'Get contact name, relationship, and any notes about them',
        inputSchema: z.object({}),
        callback: async () => {
          return JSON.stringify({
            name: contactData.contact.name,
            relationship: contactData.contact.relationshipTag,
            notes: contactData.contact.notes || 'No specific notes',
            lastContacted: contactData.contact.lastContactedAt,
          });
        },
      }),
      tool({
        name: 'get_recent_interactions',
        description: 'Get recent conversations and what was discussed',
        inputSchema: z.object({}),
        callback: async () => {
          return JSON.stringify(
            contactData.interactions.slice(0, 3).map((interaction) => ({
              date: (interaction as { interactionDate: string })
                .interactionDate,
              notes:
                (interaction as { notes?: string }).notes ||
                'General conversation',
            }))
          );
        },
      }),
    ];

    const agent = new Agent({
      systemPrompt: SYSTEM_PROMPT,
      tools: tools,
    });

    const response = await agent.invoke(
      `Generate a message for ${contactData.contact.name}. Use the tools to check their info and recent interactions, then return ONLY the message text.`
    );

    // Extract message content from response
    const lastMessage = response.lastMessage as
      | string
      | { content: Array<{ text?: string }> }
      | { role: string; content: string };

    let messageText = '';
    if (typeof lastMessage === 'string') {
      messageText = lastMessage;
    } else if ('content' in lastMessage && Array.isArray(lastMessage.content)) {
      messageText = lastMessage.content.map((c) => c.text || '').join('');
    } else if (
      'content' in lastMessage &&
      typeof lastMessage.content === 'string'
    ) {
      messageText = lastMessage.content;
    } else {
      messageText = JSON.stringify(lastMessage);
    }

    return {
      message: messageText,
      contactName: contactData.contact.name,
    };
  } catch (error) {
    console.error('Error generating message:', error);
    throw new Error('Failed to generate message');
  }
};

async function getContactWithInteractions(contactId: string) {
  try {
    // Fetch contact
    const contactResponse = await dynamodb.send(
      new GetItemCommand({
        TableName: process.env.CONTACT_TABLE_NAME!,
        Key: marshall({ id: contactId }),
      })
    );

    if (!contactResponse.Item) {
      throw new Error('Contact not found');
    }

    const contact = unmarshall(contactResponse.Item);

    // Fetch interactions for this contact using correct GSI name
    const interactionsResponse = await dynamodb.send(
      new QueryCommand({
        TableName: process.env.INTERACTION_TABLE_NAME!,
        IndexName: 'interactionsByContactId',
        KeyConditionExpression: 'contactId = :contactId',
        ExpressionAttributeValues: marshall({
          ':contactId': contactId,
        }),
        ScanIndexForward: false, // Most recent first
        Limit: 5,
      })
    );

    const interactions =
      interactionsResponse.Items?.map((item) =>
        unmarshall(item as Record<string, AttributeValue>)
      ) || [];

    return {
      contact,
      interactions,
    };
  } catch (error) {
    console.error('Error fetching contact data:', error);
    throw error;
  }
}
