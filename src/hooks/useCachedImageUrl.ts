import { useQuery } from '@tanstack/react-query';
import { useImageUpload } from '@/hooks/useImageUpload';

export function useCachedImageUrl(imageKey?: string | null) {
  const { getImageUrl } = useImageUpload();

  return useQuery({
    queryKey: ['imageUrl', imageKey],
    queryFn: () => getImageUrl(imageKey!),
    enabled: !!imageKey,
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}
