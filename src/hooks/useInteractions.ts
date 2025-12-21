import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

export function useInteractions(contactId?: string) {
  const queryClient = useQueryClient();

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
      next: (interaction) => {
        // Update all interactions query
        queryClient.setQueryData(
          ['interactions'],
          (old: Schema['Interaction']['type'][] = []) => [...old, interaction]
        );
        // Update specific contact interactions query if it matches
        if (contactId && interaction.contactId === contactId) {
          queryClient.setQueryData(
            ['interactions', contactId],
            (old: Schema['Interaction']['type'][] = []) => [...old, interaction]
          );
        }
      },
    });

    const deleteSub = client.models.Interaction.onDelete().subscribe({
      next: (interaction) => {
        queryClient.setQueryData(
          ['interactions'],
          (old: Schema['Interaction']['type'][] = []) =>
            old.filter((i) => i.id !== interaction.id)
        );
        if (contactId) {
          queryClient.setQueryData(
            ['interactions', contactId],
            (old: Schema['Interaction']['type'][] = []) =>
              old.filter((i) => i.id !== interaction.id)
          );
        }
      },
    });

    return () => {
      createSub.unsubscribe();
      deleteSub.unsubscribe();
    };
  }, [queryClient, contactId]);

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
