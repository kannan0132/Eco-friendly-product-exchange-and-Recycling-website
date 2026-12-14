import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProducts, createExchangeRequest } from '../services/store';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  'All',
  'Kitchen & Dining',
  'Solar & Energy',
  'Fashion & Bags',
  'Home & Garden',
  'Upcycled Crafts',
  'Personal Care',
];

const CONDITIONS = ['All', 'New', 'Like New', 'Good', 'Fair'];

export default function Products({ notify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [condition, setCondition] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [offeredItem, setOfferedItem] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (onlyAvailable && p.status !== 'available') return false;
      if (category !== 'All' && p.category !== category) return false;
      if (condition !== 'All' && p.condition !== condition) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.ecoMaterial.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, category, condition, onlyAvailable]);

  function openExchangeModal(product) {
    if (!user) {
      notify('Please sign in to send an exchange request.', 'error');
      navigate('/login');
      return;
    }
    setSelectedProduct(product);
    setOfferedItem('');
    setMessage('');
  }

  async function handleSendRequest(e) {
    e.preventDefault();
    if (!selectedProduct) return;
    setSubmitting(true);
    try {
      await createExchangeRequest(
        {
          productId: selectedProduct.id,
          productTitle: selectedProduct.title,
          productImage: selectedProduct.imageUrl,
          ownerId: selectedProduct.ownerId,
          ownerName: selectedProduct.ownerName,
          offeredItem,
          message,
        },
        user
      );
      notify(`Exchange request sent to ${selectedProduct.ownerName}!`);
      setSelectedProduct(null);
    } catch (err) {
      notify(err.message || 'Failed to send request.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Eco-Friendly Product Listings</h1>
          <p className="page-subtitle">
            Browse sustainable items and propose direct zero-waste exchanges
          </p>
        </div>
        {user && (
          <Link to="/upload-product" className="btn btn-primary">
            <PlusCircle size={16} /> Upload Product
          </Link>
        )}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-4" style={{ alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Products</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 11, top: 12, color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34 }}
                placeholder="Bamboo, solar, glass..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Condition</label>
            <select
              className="form-control"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 8 }}>
            <input
              id="onlyAvail"
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            <label htmlFor="onlyAvail" style={{ fontSize: '0.9rem', fontWeight: 500 }}>
              Available only
            </label>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="product-meta">No products match your search or filter criteria.</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currentUserId={user?.uid}
              onRequestExchange={openExchangeModal}
            />
          ))}
        </div>
      )}

      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h2 style={{ fontSize: '1.25rem', color: 'var(--primary-dark)' }}>
                Request Product Exchange
              </h2>
              <button
                onClick={() => setSelectedProduct(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <p className="product-meta" style={{ marginBottom: 14 }}>
              Requesting: <strong>{selectedProduct.title}</strong> from{' '}
              <strong>{selectedProduct.ownerName}</strong>
              <br />
              Owner wants: <em>{selectedProduct.wantedInExchange}</em>
            </p>

            <form onSubmit={handleSendRequest}>
              <div className="form-group">
                <label className="form-label">Item You Are Offering</label>
                <input
                  type="text"
                  className="form-control"
                  value={offeredItem}
                  onChange={(e) => setOfferedItem(e.target.value)}
                  placeholder="e.g., Reusable glass jars (set of 4)"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message to Owner</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Suggest a meetup spot or share item condition..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelectedProduct(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send Exchange Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
