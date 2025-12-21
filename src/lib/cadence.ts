import { differenceInDays } from 'date-fns';

export type CadenceStatus =
  | 'fresh'
  | 'nice-time-soon'
  | 'good-time-to-reconnect';

export function calculateCadenceStatus(
  lastContactedAt: string | null,
  preferredCadence: 'weekly' | 'monthly' | 'quarterly' | 'yearly'
): CadenceStatus {
  if (!lastContactedAt) {
    return 'good-time-to-reconnect';
  }

  const lastContact = new Date(lastContactedAt);
  const now = new Date();
  const daysSince = differenceInDays(now, lastContact);

  const thresholds = {
    weekly: { fresh: 3, soon: 5 },
    monthly: { fresh: 14, soon: 21 },
    quarterly: { fresh: 60, soon: 75 },
    yearly: { fresh: 300, soon: 330 },
  };

  const threshold = thresholds[preferredCadence];

  if (daysSince <= threshold.fresh) {
    return 'fresh';
  } else if (daysSince <= threshold.soon) {
    return 'nice-time-soon';
  } else {
    return 'good-time-to-reconnect';
  }
}

export function getCadenceStatusText(status: CadenceStatus): string {
  switch (status) {
    case 'fresh':
      return 'Still fresh';
    case 'nice-time-soon':
      return 'Nice time soon';
    case 'good-time-to-reconnect':
      return 'Good time to reconnect';
  }
}

export function getCadenceStatusColor(status: CadenceStatus): string {
  switch (status) {
    case 'fresh':
      return 'text-green-600';
    case 'nice-time-soon':
      return 'text-blue-600';
    case 'good-time-to-reconnect':
      return 'text-purple-600';
  }
}
