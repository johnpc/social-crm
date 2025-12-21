import { useState } from 'react';
import { updatePassword, deleteUser } from 'aws-amplify/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  isIOS,
  setupNotifications,
  cancelNotifications,
} from '@/utils/notifications';

export function Settings() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const [notificationSuccess, setNotificationSuccess] = useState('');

  const handleSetupNotifications = async () => {
    setLoading(true);
    setNotificationError('');
    setNotificationSuccess('');

    try {
      const success = await setupNotifications();
      if (success) {
        setNotificationsEnabled(true);
        setNotificationSuccess('Weekly reminders set up successfully!');
      } else {
        setNotificationError(
          'Failed to set up notifications. Please check permissions.'
        );
      }
    } catch {
      setNotificationError('Failed to set up notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelNotifications = async () => {
    setLoading(true);
    try {
      await cancelNotifications();
      setNotificationsEnabled(false);
      setNotificationSuccess('Notifications cancelled');
    } catch {
      setNotificationError('Failed to cancel notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await updatePassword({ oldPassword, newPassword });
      setSuccess('Password changed successfully');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to change password'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        'Are you sure you want to delete your account? This cannot be undone.'
      )
    ) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await deleteUser();
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete account');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600">Manage your account and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              type="password"
              placeholder="Current password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-green-600">{success}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? 'Changing...' : 'Change Password'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isIOS() && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Reminders</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Get gentle weekly reminders on Mondays to check in with friends
              and family.
            </p>
            {notificationError && (
              <p className="text-sm text-red-600 mb-4">{notificationError}</p>
            )}
            {notificationSuccess && (
              <p className="text-sm text-green-600 mb-4">
                {notificationSuccess}
              </p>
            )}
            {!notificationsEnabled ? (
              <Button onClick={handleSetupNotifications} disabled={loading}>
                {loading ? 'Setting up...' : 'Enable Weekly Reminders'}
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={handleCancelNotifications}
                disabled={loading}
              >
                {loading ? 'Cancelling...' : 'Disable Reminders'}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Support</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 mb-4">
            Need help? Have feedback? Get in touch:
          </p>
          <a
            href="mailto:john@johncorser.com"
            className="text-blue-600 hover:text-blue-700 underline"
          >
            john@johncorser.com
          </a>
        </CardContent>
      </Card>

      <Separator />

      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 mb-4">
            Permanently delete your account and all data. This cannot be undone.
          </p>
          <Button
            variant="destructive"
            onClick={handleDeleteAccount}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Account'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
