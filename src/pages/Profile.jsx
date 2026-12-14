import { useState } from 'react';
import { Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile({ notify }) {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    location: user.location || '',
    bio: user.bio || '',
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      notify('Profile updated successfully!');
    } catch (err) {
      notify(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: 'var(--primary-light)',
              color: 'var(--primary-dark)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <User size={26} />
          </div>
          <div>
            <h1 className="page-title" style={{ fontSize: '1.45rem' }}>
              Profile Management
            </h1>
            <p className="page-subtitle">
              {user.email} • Role:{' '}
              <span className="badge badge-green" style={{ textTransform: 'capitalize' }}>
                {user.role}
              </span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-control"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="City, State"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Eco Bio</label>
            <textarea
              className="form-control"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell the community about your sustainability interests..."
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
