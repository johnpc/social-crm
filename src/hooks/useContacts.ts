import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

export function useContacts() {
  const queryClient = useQueryClient();

  // Query for contacts
  const {
    data: contacts = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const { data } = await client.models.Contact.list();
      return data;
    },
  });

  // Set up subscriptions
  useEffect(() => {
    const createSub = client.models.Contact.onCreate().subscribe({
      next: (contact) => {
        queryClient.setQueryData(
          ['contacts'],
          (old: Schema['Contact']['type'][] = []) => [...old, contact]
        );
      },
    });

    const updateSub = client.models.Contact.onUpdate().subscribe({
      next: (contact) => {
        queryClient.setQueryData(
          ['contacts'],
          (old: Schema['Contact']['type'][] = []) =>
            old.map((c) => (c.id === contact.id ? contact : c))
        );
      },
    });

    const deleteSub = client.models.Contact.onDelete().subscribe({
      next: (contact) => {
        queryClient.setQueryData(
          ['contacts'],
          (old: Schema['Contact']['type'][] = []) =>
            old.filter((c) => c.id !== contact.id)
        );
      },
    });

    return () => {
      createSub.unsubscribe();
      updateSub.unsubscribe();
      deleteSub.unsubscribe();
    };
  }, [queryClient]);

  // Mutations
  const createContactMutation = useMutation({
    mutationFn: async (contact: {
      name: string;
      relationshipTag: string;
      preferredCadence?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
      notes?: string;
    }) => {
      const { data } = await client.models.Contact.create({
        ...contact,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return data;
    },
  });

  const updateContactMutation = useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Schema['Contact']['type']>;
    }) => {
      const { data } = await client.models.Contact.update({
        id,
        ...updates,
        updatedAt: new Date().toISOString(),
      });
      return data;
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      await client.models.Contact.delete({ id });
      return id;
    },
  });

  return {
    contacts,
    loading,
    error: error?.message || null,
    createContact: createContactMutation.mutateAsync,
    updateContact: (id: string, updates: Partial<Schema['Contact']['type']>) =>
      updateContactMutation.mutateAsync({ id, updates }),
    deleteContact: deleteContactMutation.mutateAsync,
    refetch: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  };
}
