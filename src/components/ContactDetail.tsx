import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useContacts } from '@/hooks/useContacts';
import { useInteractions } from '@/hooks/useInteractions';
import { useMessageGeneration } from '@/hooks/useMessageGeneration';
import {
  calculateCadenceStatus,
  getCadenceStatusText,
  getCadenceStatusColor,
} from '@/lib/cadence';
import { formatRelativeDate } from '@/lib/dateUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from '@/components/ImageUpload';
import { ContactAvatar } from '@/components/ContactAvatar';

export function ContactDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, updateContact, deleteContact } = useContacts();
  const { interactions, createInteraction } = useInteractions(id);
  const { generateMessage, isGenerating, generatedMessage, clearMessage } =
    useMessageGeneration();

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [interactionNotes, setInteractionNotes] = useState('');
  const [editData, setEditData] = useState({
    name: '',
    relationshipTag: '',
    preferredCadence: 'monthly' as
      | 'weekly'
      | 'monthly'
      | 'quarterly'
      | 'yearly',
    notes: '',
    imageKey: null as string | null,
  });

  const contact = contacts.find((c) => c.id === id);

  if (!contact) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-medium text-slate-900 mb-2">
          Contact not found
        </h2>
        <Link to="/contacts">
          <Button variant="outline">← Back to Contacts</Button>
        </Link>
      </div>
    );
  }

  const status = calculateCadenceStatus(
    contact.lastContactedAt || null,
    contact.preferredCadence || 'monthly'
  );

  const handleEdit = () => {
    setEditData({
      name: contact.name,
      relationshipTag: contact.relationshipTag,
      preferredCadence: contact.preferredCadence || 'monthly',
      notes: contact.notes || '',
      imageKey: contact.imageKey || null,
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await updateContact(contact.id, {
        name: editData.name.trim(),
        relationshipTag: editData.relationshipTag.trim(),
        preferredCadence: editData.preferredCadence,
        notes: editData.notes.trim() || null,
        imageKey: editData.imageKey || null,
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update contact:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteContact(contact.id);
      navigate('/contacts');
    } catch (error) {
      console.error('Failed to delete contact:', error);
    }
  };

  const handleWeTalked = async () => {
    try {
      await createInteraction({
        contactId: contact.id,
        interactionDate: new Date().toISOString(),
        notes: interactionNotes.trim() || 'We talked',
      });
      // Update lastContactedAt
      await updateContact(contact.id, {
        lastContactedAt: new Date().toISOString(),
      });
      // Reset and close
      setInteractionNotes('');
      setShowNotesInput(false);
    } catch (error) {
      console.error('Failed to log interaction:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/contacts">
          <Button variant="outline">← Back to Contacts</Button>
        </Link>
        <div className="flex gap-2">
          <Button
            onClick={() => generateMessage(contact.id)}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isGenerating ? 'Generating...' : 'Generate Message'}
          </Button>
          <Button
            onClick={() => setShowNotesInput(true)}
            className="bg-green-400 hover:bg-green-500"
          >
            We Talked
          </Button>
          {!isEditing && (
            <Button variant="outline" onClick={handleEdit}>
              Edit
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            {!isEditing && (
              <ContactAvatar
                imageKey={contact.imageKey}
                name={contact.name}
                size="lg"
              />
            )}
            <div className="flex-1">
              {isEditing ? (
                <Input
                  value={editData.name}
                  onChange={(e) =>
                    setEditData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="text-2xl font-bold mb-2"
                />
              ) : (
                <CardTitle className="text-2xl">{contact.name}</CardTitle>
              )}
              <div
                className={`text-sm font-medium ${getCadenceStatusColor(status)}`}
              >
                {getCadenceStatusText(status)}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing && (
            <ImageUpload
              currentImageKey={editData.imageKey || undefined}
              onImageChange={(imageKey) =>
                setEditData((prev) => ({ ...prev, imageKey }))
              }
              contactId={contact.id}
            />
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Relationship
            </label>
            {isEditing ? (
              <Input
                value={editData.relationshipTag}
                onChange={(e) =>
                  setEditData((prev) => ({
                    ...prev,
                    relationshipTag: e.target.value,
                  }))
                }
              />
            ) : (
              <p className="text-slate-900">{contact.relationshipTag}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Preferred Cadence
            </label>
            {isEditing ? (
              <select
                value={editData.preferredCadence}
                onChange={(e) =>
                  setEditData((prev) => ({
                    ...prev,
                    preferredCadence: e.target.value as
                      | 'weekly'
                      | 'monthly'
                      | 'quarterly'
                      | 'yearly',
                  }))
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            ) : (
              <p className="text-slate-900 capitalize">
                {contact.preferredCadence || 'monthly'}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Notes
            </label>
            {isEditing ? (
              <textarea
                value={editData.notes}
                onChange={(e) =>
                  setEditData((prev) => ({ ...prev, notes: e.target.value }))
                }
                rows={3}
                className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-slate-900">{contact.notes || 'No notes'}</p>
            )}
          </div>

          {contact.lastContactedAt && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Last Contacted
              </label>
              <p className="text-slate-900">
                {formatRelativeDate(contact.lastContactedAt)}
              </p>
            </div>
          )}

          {isEditing && (
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave}>Save Changes</Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {showNotesInput && (
        <Card>
          <CardHeader>
            <CardTitle>Add Interaction Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  What did you talk about? (optional)
                </label>
                <textarea
                  value={interactionNotes}
                  onChange={(e) => setInteractionNotes(e.target.value)}
                  placeholder="e.g., Caught up about work, discussed vacation plans..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleWeTalked}
                  className="bg-green-400 hover:bg-green-500"
                >
                  Log Interaction
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowNotesInput(false);
                    setInteractionNotes('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {generatedMessage && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Message</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-lg border">
                <p className="text-slate-900 whitespace-pre-wrap">
                  {generatedMessage}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    navigator.clipboard.writeText(generatedMessage)
                  }
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Copy Message
                </Button>
                <Button variant="outline" onClick={clearMessage}>
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {interactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Interaction History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {interactions
                .sort(
                  (a, b) =>
                    new Date(b.interactionDate).getTime() -
                    new Date(a.interactionDate).getTime()
                )
                .map((interaction) => (
                  <div
                    key={interaction.id}
                    className="flex justify-between items-center p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-slate-900">
                        {interaction.notes || 'Interaction'}
                      </div>
                      <div className="text-sm text-slate-500">
                        {formatRelativeDate(interaction.interactionDate)}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!isEditing && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Danger Zone
              </h3>
              {!showDeleteConfirm ? (
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Delete Contact
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-slate-600 mb-3">
                    Are you sure? This action cannot be undone.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button
                      onClick={handleDelete}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Yes, Delete
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowDeleteConfirm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
