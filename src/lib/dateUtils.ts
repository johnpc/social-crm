import { formatDistanceToNow, isToday, isYesterday } from 'date-fns';

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);

  if (isToday(date)) {
    return 'today';
  }

  if (isYesterday(date)) {
    return 'yesterday';
  }

  return formatDistanceToNow(date, { addSuffix: true });
}
