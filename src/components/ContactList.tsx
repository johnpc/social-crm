import { Link } from 'react-router-dom';
import { useContacts } from '@/hooks/useContacts';
import {
  calculateCadenceStatus,
  getCadenceStatusText,
  getCadenceStatusColor,
} from '@/lib/cadence';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function ContactList() {
  const { contacts, loading } = useContacts();

  if (loading) {
    return <div className="text-center py-8">Loading contacts...</div>;
  }

  const contactsWithStatus = contacts.map((contact) => ({
    ...contact,
    status: calculateCadenceStatus(
      contact.lastContactedAt || null,
      contact.preferredCadence || 'monthly'
    ),
  }));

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
            <Card key={contact.id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-slate-900">
                      {contact.name}
                    </h3>
                    <p className="text-slate-600">{contact.relationshipTag}</p>
                    {contact.notes && (
                      <p className="text-sm text-slate-500 mt-1">
                        {contact.notes}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                      <span>
                        Cadence: {contact.preferredCadence || 'monthly'}
                      </span>
                      {contact.lastContactedAt && (
                        <span>
                          Last contact:{' '}
                          {new Date(
                            contact.lastContactedAt
                          ).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-sm font-medium ${getCadenceStatusColor(contact.status)}`}
                    >
                      {getCadenceStatusText(contact.status)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
