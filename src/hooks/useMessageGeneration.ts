import { useState } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

export function useMessageGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null);

  const generateMessage = async (contactId: string) => {
    setIsGenerating(true);
    try {
      const response = await client.queries.generateMessage({
        contactId,
      });

      if (response.data) {
        setGeneratedMessage(response.data.message);
        return response.data.message;
      }
      throw new Error('No message generated');
    } catch (error) {
      console.error('Failed to generate message:', error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const clearMessage = () => {
    setGeneratedMessage(null);
  };

  return {
    generateMessage,
    isGenerating,
    generatedMessage,
    clearMessage,
  };
}
