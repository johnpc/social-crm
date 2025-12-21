import type { Schema } from '../../data/resource';
import { Agent, tool } from '@strands-agents/sdk';
import { z } from 'zod';

type Handler = Schema['generateMessage']['functionHandler'];

const SYSTEM_PROMPT = `You are a warm, thoughtful friend helping someone stay in touch with people they care about.

Your job is to generate a single, copy-pasteable message that feels natural, genuine, and human. The message should:

- Be warm and friendly, never pushy or guilt-driven
- Sound like it's coming from a real person, not a bot
- Be appropriate for the relationship and context
- Include a gentle reason to reconnect (shared memory, life update, simple check-in)
- Be the right length - not too short (feels impersonal) or too long (feels overwhelming)
- End with an easy, low-pressure way to respond

NEVER mention:
- That this is AI-generated
- Cadence, schedules, or "staying in touch" systems
- Being "overdue" or "should have" language
- Productivity or networking

The tone should feel like: "Hey, I was thinking about you and wanted to reach out" rather than "I'm following up because it's been X days."

Generate ONE message only. Make it feel completely natural and human.`;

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
        name: 'get_contact_profile',
        description: 'Get contact information and relationship context',
        inputSchema: z.object({}),
        callback: async () => {
          return JSON.stringify({
            name: contactData.contact.name,
            relationshipTag: contactData.contact.relationshipTag,
            notes: contactData.contact.notes || '',
            preferredCadence: contactData.contact.preferredCadence,
            lastContactedAt: contactData.contact.lastContactedAt,
          });
        },
      }),
      tool({
        name: 'get_recent_interactions',
        description: 'Get recent interaction history with this contact',
        inputSchema: z.object({}),
        callback: async () => {
          return JSON.stringify(
            contactData.interactions.map((interaction) => ({
              date: interaction.createdAt,
              notes: interaction.notes || 'Had a conversation',
              type: interaction.type,
            }))
          );
        },
      }),
    ];

    // Create agent and generate message
    const agent = new Agent({
      systemPrompt: SYSTEM_PROMPT,
      tools: tools,
    });

    const response = await agent.invoke(
      `Please generate a warm, natural message to reconnect with ${contactData.contact.name}. Use the tools to understand our relationship and recent interactions, then create a single copy-pasteable message I can send.`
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
  // TODO: Implement actual Amplify Data client usage
  // This would require importing and configuring the Amplify client
  // For now, returning mock structure until we implement the data layer
  return {
    contact: {
      id: contactId,
      name: 'Mock Contact',
      relationshipTag: 'friend',
      notes: '',
      preferredCadence: 'monthly' as const,
      lastContactedAt: new Date().toISOString(),
    },
    interactions: [] as Array<{
      createdAt: string;
      notes: string;
      type: string;
    }>,
  };
}
