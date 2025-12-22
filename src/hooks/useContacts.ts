import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { generateClient } from 'aws-amplify/data';
import { getUrl } from 'aws-amplify/storage';
import type { Schema } from '../../amplify/data/resource';

export function useContacts() {
  const queryClient = useQueryClient();
  const client = generateClient<Schema>();

  // Query for contacts with cached image URLs
  const {
    data: contacts = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const { data } = await client.models.Contact.list();

      // Pre-fetch and cache image URLs
      const contactsWithImages = await Promise.all(
        data.map(async (contact) => {
          if (contact.imageKey) {
            try {
              const result = await getUrl({
                key: contact.imageKey,
                options: { accessLevel: 'private' },
              });
              // Cache the image URL in React Query
              queryClient.setQueryData(
                ['imageUrl', contact.imageKey],
                result.url.toString()
              );
              return { ...contact, cachedImageUrl: result.url.toString() };
            } catch (error) {
              console.error(
                'Failed to load image for contact:',
                contact.id,
                error
              );
              return contact;
            }
          }
          return contact;
        })
      );

      return contactsWithImages;
    },
  });

  // Set up subscriptions
  useEffect(() => {
    const createSub = client.models.Contact.onCreate().subscribe({
      next: () => {
        queryClient.invalidateQueries({ queryKey: ['contacts'] });
      },
    });

    const updateSub = client.models.Contact.onUpdate().subscribe({
      next: () => {
        queryClient.invalidateQueries({ queryKey: ['contacts'] });
      },
    });

    const deleteSub = client.models.Contact.onDelete().subscribe({
      next: () => {
        queryClient.invalidateQueries({ queryKey: ['contacts'] });
      },
    });

    return () => {
      createSub.unsubscribe();
      updateSub.unsubscribe();
      deleteSub.unsubscribe();
    };
    // client.models.Contact is a stable reference from Amplify client, must be omitted to prevent unnecessary re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient]);

  // Mutations
  const createContactMutation = useMutation({
    mutationFn: async (contact: {
      name: string;
      relationshipTag: string;
      preferredCadence?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
      notes?: string;
      imageKey?: string;
    }) => {
      const { data } = await client.models.Contact.create({
        ...contact,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return data;
    },
    onSuccess: (newContact) => {
      // Optimistically update the cache
      if (newContact) {
        queryClient.setQueryData(
          ['contacts'],
          (old: Schema['Contact']['type'][] = []) => [...old, newContact]
        );
      }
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
    onSuccess: (updatedContact) => {
      // Optimistically update the cache
      if (updatedContact) {
        queryClient.setQueryData(
          ['contacts'],
          (old: Schema['Contact']['type'][] = []) =>
            old.map((c) => (c.id === updatedContact.id ? updatedContact : c))
        );
      }
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      await client.models.Contact.delete({ id });
      return id;
    },
    onSuccess: (deletedId) => {
      // Optimistically update the cache
      queryClient.setQueryData(
        ['contacts'],
        (old: Schema['Contact']['type'][] = []) =>
          old.filter((c) => c.id !== deletedId)
      );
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
