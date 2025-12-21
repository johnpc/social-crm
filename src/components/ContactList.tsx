import { Link } from 'react-router-dom';
import { useContacts } from '@/hooks/useContacts';
import {
  calculateCadenceStatus,
  getCadenceStatusText,
  getCadenceStatusColor,
} from '@/lib/cadence';
import { formatRelativeDate } from '@/lib/dateUtils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ContactAvatar } from '@/components/ContactAvatar';

export function ContactList() {
  const { contacts, loading } = useContacts();

  if (loading) {
    return <div className="text-center py-8">Loading contacts...</div>;
  }

  const contactsWithStatus = contacts
    .map((contact) => ({
      ...contact,
      status: calculateCadenceStatus(
        contact.lastContactedAt || null,
        contact.preferredCadence || 'monthly'
      ),
    }))
    .sort((a, b) => {
      // Sort by status priority: reconnect > soon > fresh
      const statusOrder = {
        'good-time-to-reconnect': 0,
        'nice-time-soon': 1,
        fresh: 2,
      };
      const statusDiff = statusOrder[a.status] - statusOrder[b.status];

      // If same status, sort by last contacted (older first, more recent to bottom)
      if (statusDiff === 0) {
        const aTime = a.lastContactedAt
          ? new Date(a.lastContactedAt).getTime()
          : 0;
        const bTime = b.lastContactedAt
          ? new Date(b.lastContactedAt).getTime()
          : 0;
        return aTime - bTime;
      }

      return statusDiff;
    });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Contacts</h1>
        <Link to="/contacts/add">
          <Button>Add Contact</Button>
        </Link>
      </div>

      {contacts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-4xl mb-4">📇</div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No contacts yet
            </h3>
            <p className="text-slate-600 mb-4">
              Add your first contact to start building your relationship
              network.
            </p>
            <Link to="/contacts/add">
              <Button>Add Contact</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {contactsWithStatus.map((contact) => (
            <Card
              key={contact.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
            >
              <Link to={`/contacts/${contact.id}`} className="block">
                <CardContent className="p-6">
                  <div className="grid grid-cols-3 items-center gap-4">
                    {/* Avatar - 1/3 */}
                    <div className="flex justify-center">
                      <ContactAvatar
                        imageKey={contact.imageKey}
                        name={contact.name}
                        size="lg"
                      />
                    </div>

                    {/* Name and Cadence - 1/3 */}
                    <div className="text-center">
                      <h3 className="text-xl font-medium text-slate-900 hover:text-blue-600 transition-colors">
                        {contact.name}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        {contact.preferredCadence || 'monthly'}
                      </p>
                    </div>

                    {/* Status and Last Contact - 1/3 */}
                    <div className="text-center">
                      <div
                        className={`text-lg font-medium ${getCadenceStatusColor(contact.status)}`}
                      >
                        {getCadenceStatusText(contact.status)}
                      </div>
                      {contact.lastContactedAt && (
                        <p className="text-sm text-slate-500 mt-1">
                          {formatRelativeDate(contact.lastContactedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
