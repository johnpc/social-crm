import { useQueryClient } from '@tanstack/react-query';

interface ContactAvatarProps {
  imageKey?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ContactAvatar({
  imageKey,
  name,
  size = 'md',
}: ContactAvatarProps) {
  const queryClient = useQueryClient();

  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-lg',
    lg: 'w-20 h-20 text-2xl',
  };

  // Get cached image URL from React Query cache
  const cachedImageUrl = imageKey
    ? queryClient.getQueryData<string>(['imageUrl', imageKey])
    : null;

  if (cachedImageUrl) {
    return (
      <img
        src={cachedImageUrl}
        alt={name}
        className={`${sizeClasses[size]} rounded-full object-cover border border-slate-200`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center`}
    >
      <span className="text-slate-400">👤</span>
    </div>
  );
}
