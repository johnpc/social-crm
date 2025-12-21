import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContacts } from '@/hooks/useContacts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from '@/components/ImageUpload';

export function AddContact() {
  const navigate = useNavigate();
  const { createContact } = useContacts();
  const [loading, setLoading] = useState(false);
  const [tempContactId] = useState(() => `temp-${Date.now()}`);
  const [formData, setFormData] = useState({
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.relationshipTag.trim()) return;

    setLoading(true);
    try {
      await createContact({
        name: formData.name.trim(),
        relationshipTag: formData.relationshipTag.trim(),
        preferredCadence: formData.preferredCadence,
        notes: formData.notes.trim() || undefined,
        imageKey: formData.imageKey || undefined,
      });
      navigate('/contacts');
    } catch (error) {
      console.error('Failed to create contact:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Button
          variant="outline"
          onClick={() => navigate('/contacts')}
          className="mb-4"
        >
          ← Back to Contacts
        </Button>
        <h1 className="text-3xl font-bold text-slate-900">Add Contact</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <ImageUpload
              currentImageKey={formData.imageKey || undefined}
              onImageChange={(imageKey) => handleChange('imageKey', imageKey)}
              contactId={tempContactId}
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Name *
              </label>
              <Input
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Enter contact name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Relationship *
              </label>
              <Input
                value={formData.relationshipTag}
                onChange={(e) =>
                  handleChange('relationshipTag', e.target.value)
                }
                placeholder="e.g., friend, family, coworker, neighbor"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                How often would you like to connect?
              </label>
              <select
                value={formData.preferredCadence}
                onChange={(e) =>
                  handleChange('preferredCadence', e.target.value)
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Any context that might help with future conversations..."
                rows={3}
                className="w-full px-3 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={
                  loading ||
                  !formData.name.trim() ||
                  !formData.relationshipTag.trim()
                }
              >
                {loading ? 'Adding...' : 'Add Contact'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/contacts')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
