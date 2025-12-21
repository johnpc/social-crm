import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export const isIOS = () => Capacitor.getPlatform() === 'ios';

export const setupNotifications = async () => {
  if (!isIOS()) return false;

  try {
    // Request permission
    const permission = await LocalNotifications.requestPermissions();
    if (permission.display !== 'granted') {
      return false;
    }

    // Schedule weekly notification for Mondays at 9 AM
    await LocalNotifications.schedule({
      notifications: [
        {
          title: 'Time to connect 👋',
          body: 'Check who might be nice to reach out to today',
          id: 1,
          schedule: {
            on: {
              weekday: 2, // Monday (1=Sunday, 2=Monday, etc.)
              hour: 9,
              minute: 0,
            },
            repeats: true,
          },
          actionTypeId: 'OPEN_APP',
          extra: {
            action: 'check_contacts',
          },
        },
      ],
    });

    return true;
  } catch (error) {
    console.error('Failed to setup notifications:', error);
    return false;
  }
};

export const cancelNotifications = async () => {
  if (!isIOS()) return;

  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1 }] });
  } catch (error) {
    console.error('Failed to cancel notifications:', error);
  }
};
