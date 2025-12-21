import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

export function useInteractions(contactId?: string) {
  const queryClient = useQueryClient();
  const client = generateClient<Schema>();

  // Query for interactions
  const {
    data: interactions = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ['interactions', contactId],
    queryFn: async () => {
      if (contactId) {
        const { data } = await client.models.Interaction.list({
          filter: { contactId: { eq: contactId } },
        });
        return data;
      } else {
        const { data } = await client.models.Interaction.list();
        return data;
      }
    },
  });

  // Set up subscriptions
  useEffect(() => {
    const createSub = client.models.Interaction.onCreate().subscribe({
      next: () => {
        queryClient.invalidateQueries({ queryKey: ['interactions'] });
      },
    });

    const deleteSub = client.models.Interaction.onDelete().subscribe({
      next: () => {
        queryClient.invalidateQueries({ queryKey: ['interactions'] });
      },
    });

    return () => {
      createSub.unsubscribe();
      deleteSub.unsubscribe();
    };
    // client.models.Interaction is a stable reference from Amplify client, must be omitted to prevent unnecessary re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient]);

  // Mutations
  const createInteractionMutation = useMutation({
    mutationFn: async (interaction: {
      contactId: string;
      interactionDate: string;
      notes?: string;
    }) => {
      const { data } = await client.models.Interaction.create({
        ...interaction,
        createdAt: new Date().toISOString(),
      });
      return data;
    },
  });

  const deleteInteractionMutation = useMutation({
    mutationFn: async (id: string) => {
      await client.models.Interaction.delete({ id });
      return id;
    },
  });

  return {
    interactions,
    loading,
    error: error?.message || null,
    createInteraction: createInteractionMutation.mutateAsync,
    deleteInteraction: deleteInteractionMutation.mutateAsync,
    refetch: () =>
      queryClient.invalidateQueries({ queryKey: ['interactions', contactId] }),
  };
}
