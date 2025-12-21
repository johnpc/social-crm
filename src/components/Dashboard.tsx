import { Link } from 'react-router-dom';
import { useContacts } from '@/hooks/useContacts';
import {
  calculateCadenceStatus,
  getCadenceStatusText,
  getCadenceStatusColor,
} from '@/lib/cadence';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ContactAvatar } from '@/components/ContactAvatar';

export function Dashboard() {
  const { contacts, loading } = useContacts();

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const contactsWithStatus = contacts.map((contact) => ({
    ...contact,
    status: calculateCadenceStatus(
      contact.lastContactedAt || null,
      contact.preferredCadence || 'monthly'
    ),
  }));

  const statusCounts = {
    fresh: contactsWithStatus.filter((c) => c.status === 'fresh').length,
    'nice-time-soon': contactsWithStatus.filter(
      (c) => c.status === 'nice-time-soon'
    ).length,
    'good-time-to-reconnect': contactsWithStatus.filter(
      (c) => c.status === 'good-time-to-reconnect'
    ).length,
  };

  const readyToReconnect = contactsWithStatus.filter(
    (c) => c.status === 'good-time-to-reconnect'
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <Link to="/contacts/add">
          <Button>Add Contact</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">Still Fresh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.fresh}</div>
            <p className="text-sm text-slate-600">Recent connections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-blue-600">Nice Time Soon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusCounts['nice-time-soon']}
            </div>
            <p className="text-sm text-slate-600">Coming up</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-purple-600">
              Good Time to Reconnect
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusCounts['good-time-to-reconnect']}
            </div>
            <p className="text-sm text-slate-600">Ready to reach out</p>
          </CardContent>
        </Card>
      </div>

      {readyToReconnect.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ready to Reconnect</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {readyToReconnect.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"
                >
                  <ContactAvatar
                    imageKey={contact.imageKey}
                    name={contact.name}
                    size="sm"
                  />
                  <div className="flex-1">
                    <Link to={`/contacts/${contact.id}`}>
                      <div className="font-medium text-slate-900 hover:text-blue-600 transition-colors">
                        {contact.name}
                      </div>
                    </Link>
                    <div className="text-sm text-slate-600">
                      {contact.relationshipTag}
                    </div>
                  </div>
                  <div
                    className={`text-sm font-medium ${getCadenceStatusColor(contact.status)}`}
                  >
                    {getCadenceStatusText(contact.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {contacts.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-4xl mb-4">👋</div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              Welcome to jpc.crm
            </h3>
            <p className="text-slate-600 mb-4">
              Start by adding your first contact to keep track of your
              relationships.
            </p>
            <Link to="/contacts/add">
              <Button>Add Your First Contact</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
