import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Search, Truck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getRecyclingContent,
  getPickupRequests,
  createPickupRequest,
} from '../services/store';

export default function Recycling({ notify }) {
  const { user } = useAuth();
  const [guides, setGuides] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [myPickups, setMyPickups] = useState([]);

  const [pickupForm, setPickupForm] = useState({
    phone: '',
    address: user?.location || '',
    category: 'Plastics',
    estimatedWeightKg: 3,
    preferredDate: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  async function loadAll() {
    const [content, pickups] = await Promise.all([
      getRecyclingContent(),
      user ? getPickupRequests(user) : Promise.resolve([]),
    ]);
    setGuides(content);
    setMyPickups(pickups);
  }

  useEffect(() => {
    loadAll();
  }, [user]);

  const categories = useMemo(
    () => ['All', ...new Set(guides.map((g) => g.category))],
    [guides]
  );

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guides.filter((g) => {
      if (selectedCategory !== 'All' && g.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        g.materialName.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.binColor.toLowerCase().includes(q) ||
        g.avoid.toLowerCase().includes(q)
      );
    });
  }, [guides, search, selectedCategory]);

  async function handlePickupSubmit(e) {
    e.preventDefault();
    if (!user) {
      notify('Please sign in to schedule a recycling pickup.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await createPickupRequest(
        {
          ...pickupForm,
          estimatedWeightKg: Number(pickupForm.estimatedWeightKg),
        },
        user
      );
      notify('Recycling pickup request submitted!');
      setPickupForm({
        phone: '',
        address: user.location || '',
        category: 'Plastics',
        estimatedWeightKg: 3,
        preferredDate: '',
        notes: '',
      });
      loadAll();
    } catch (err) {
      notify(err.message || 'Failed to submit pickup request.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Recycling Information & Pickup</h1>
          <p className="page-subtitle">
            Search materials, check sorting guidelines, and book a doorstep recycling pickup
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-2" style={{ alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Material or Keyword</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 11, top: 12, color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34 }}
                placeholder="Search PET plastic, battery, cardboard, glass..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="tabs" style={{ marginBottom: 0 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 36 }}>
        {filteredGuides.map((guide) => (
          <div key={guide.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span className="badge badge-green">
                <Recycle size={13} /> {guide.category}
              </span>
              <span className="badge badge-blue">{guide.binColor}</span>
            </div>

            <h3 style={{ fontSize: '1.12rem', color: 'var(--primary-dark)', marginBottom: 10 }}>
              {guide.materialName}
            </h3>

            <p style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: 6 }}>
              Preparation Guidelines:
            </p>
            <ul style={{ paddingLeft: 18, marginBottom: 12, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {(guide.preparationSteps || []).map((step, i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  {step}
                </li>
              ))}
            </ul>

            <div
              style={{
                background: '#fef2f2',
                color: '#991b1b',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: '0.84rem',
                marginBottom: 10,
                display: 'flex',
                gap: 8,
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Avoid:</strong> {guide.avoid}
              </span>
            </div>

            <div
              style={{
                background: 'var(--surface-alt)',
                color: 'var(--primary-dark)',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: '0.84rem',
                display: 'flex',
                gap: 8,
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{guide.impactNote}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Truck size={22} color="#2d6a4f" />
            <h2 style={{ fontSize: '1.25rem', color: 'var(--primary-dark)' }}>
              Schedule Recycling Pickup
            </h2>
          </div>

          {!user ? (
            <div style={{ padding: '16px 0' }}>
              <p className="product-meta" style={{ marginBottom: 14 }}>
                Please sign in to submit a doorstep recycling pickup request.
              </p>
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign In to Schedule
              </Link>
            </div>
          ) : (
            <form onSubmit={handlePickupSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Material Category</label>
                  <select
                    className="form-control"
                    value={pickupForm.category}
                    onChange={(e) => setPickupForm({ ...pickupForm, category: e.target.value })}
                  >
                    <option value="Plastics">Plastics</option>
                    <option value="E-Waste">E-Waste</option>
                    <option value="Paper & Cardboard">Paper & Cardboard</option>
                    <option value="Glass & Metal">Glass & Metal</option>
                    <option value="Textiles">Textiles</option>
                    <option value="Mixed Recyclables">Mixed Recyclables</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Estimated Weight (kg)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    className="form-control"
                    value={pickupForm.estimatedWeightKg}
                    onChange={(e) =>
                      setPickupForm({ ...pickupForm, estimatedWeightKg: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={pickupForm.phone}
                    onChange={(e) => setPickupForm({ ...pickupForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Preferred Pickup Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={pickupForm.preferredDate}
                    onChange={(e) =>
                      setPickupForm({ ...pickupForm, preferredDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Pickup Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={pickupForm.address}
                  onChange={(e) => setPickupForm({ ...pickupForm, address: e.target.value })}
                  placeholder="House/Flat No., Street, Area, City"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Item Notes</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={pickupForm.notes}
                  onChange={(e) => setPickupForm({ ...pickupForm, notes: e.target.value })}
                  placeholder="Describe items (e.g., 2 bags of rinsed PET bottles, 1 old keyboard)"
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Pickup Request'}
              </button>
            </form>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--primary-dark)', marginBottom: 14 }}>
            My Pickup Requests
          </h2>
          {!user ? (
            <p className="product-meta">Sign in to view your scheduled pickups.</p>
          ) : myPickups.length === 0 ? (
            <p className="product-meta">You have not scheduled any pickups yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {myPickups.map((p) => (
                <div
                  key={p.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 12,
                    background: 'var(--bg)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{p.category} ({p.estimatedWeightKg} kg)</strong>
                    <span
                      className={`badge ${
                        p.status === 'completed'
                          ? 'badge-green'
                          : p.status === 'scheduled'
                          ? 'badge-blue'
                          : 'badge-amber'
                      }`}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="product-meta">
                    Date: {p.preferredDate} • {p.address}
                  </p>
                  {p.notes && <p className="product-meta">{p.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
