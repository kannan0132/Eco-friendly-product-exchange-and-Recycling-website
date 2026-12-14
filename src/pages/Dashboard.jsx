import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, PlusCircle, Repeat, Recycle, Award, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getProducts,
  updateProduct,
  deleteProduct,
  getExchanges,
  getPickupRequests,
} from '../services/store';
import ProductCard from '../components/ProductCard';

export default function Dashboard({ notify }) {
  const { user } = useAuth();
  const [myProducts, setMyProducts] = useState([]);
  const [myExchanges, setMyExchanges] = useState([]);
  const [myPickups, setMyPickups] = useState([]);
  const [editing, setEditing] = useState(null);

  async function loadData() {
    const [products, exchanges, pickups] = await Promise.all([
      getProducts(),
      getExchanges(user),
      getPickupRequests(user),
    ]);
    setMyProducts(products.filter((p) => p.ownerId === user.uid));
    setMyExchanges(exchanges);
    setMyPickups(pickups);
  }

  useEffect(() => {
    loadData();
  }, [user]);

  async function handleDeleteProduct(id) {
    try {
      await deleteProduct(id, user);
      notify('Listing deleted.');
      loadData();
    } catch (err) {
      notify(err.message || 'Could not delete listing.', 'error');
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    try {
      await updateProduct(
        editing.id,
        {
          title: editing.title,
          condition: editing.condition,
          wantedInExchange: editing.wantedInExchange,
          description: editing.description,
        },
        user
      );
      notify('Product updated.');
      setEditing(null);
      loadData();
    } catch (err) {
      notify(err.message || 'Could not update listing.', 'error');
    }
  }

  const incomingCount = myExchanges.filter(
    (e) => e.ownerId === user.uid && e.status === 'pending'
  ).length;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user.name}</h1>
          <p className="page-subtitle">
            Role: <strong style={{ textTransform: 'capitalize' }}>{user.role}</strong> •{' '}
            {user.location || 'Location not set'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/upload-product" className="btn btn-primary">
            <PlusCircle size={16} /> List Eco Product
          </Link>
          <Link to="/profile" className="btn btn-outline">
            Edit Profile
          </Link>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="card">
          <Package size={22} color="#2d6a4f" />
          <h2 style={{ fontSize: '1.6rem', marginTop: 8 }}>{myProducts.length}</h2>
          <p className="product-meta">My Listed Products</p>
        </div>
        <div className="card">
          <Repeat size={22} color="#d97706" />
          <h2 style={{ fontSize: '1.6rem', marginTop: 8 }}>{incomingCount}</h2>
          <p className="product-meta">Pending Incoming Requests</p>
        </div>
        <div className="card">
          <Recycle size={22} color="#2d6a4f" />
          <h2 style={{ fontSize: '1.6rem', marginTop: 8 }}>{myPickups.length}</h2>
          <p className="product-meta">My Recycling Pickups</p>
        </div>
        <div className="card">
          <Award size={22} color="#2d6a4f" />
          <h2 style={{ fontSize: '1.6rem', marginTop: 8 }}>{user.ecoPoints ?? 50}</h2>
          <p className="product-meta">Eco Impact Points</p>
        </div>
      </div>

      <div className="page-header">
        <h2 className="page-title" style={{ fontSize: '1.3rem' }}>
          My Listed Products
        </h2>
        <Link to="/exchanges" className="btn btn-outline btn-sm">
          Manage Exchanges ({myExchanges.length})
        </Link>
      </div>

      {myProducts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <p className="product-meta" style={{ marginBottom: 14 }}>
            You haven&apos;t listed any eco-friendly products yet.
          </p>
          <Link to="/upload-product" className="btn btn-primary btn-sm">
            Upload Your First Product
          </Link>
        </div>
      ) : (
        <div className="grid-3">
          {myProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currentUserId={user.uid}
              onEdit={setEditing}
              onDelete={handleDeleteProduct}
            />
          ))}
        </div>
      )}

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.2rem', color: 'var(--primary-dark)' }}>Edit Your Product</h2>
              <button
                onClick={() => setEditing(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Condition</label>
                <select
                  className="form-control"
                  value={editing.condition}
                  onChange={(e) => setEditing({ ...editing, condition: e.target.value })}
                >
                  <option value="New">New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Wanted in Exchange</label>
                <input
                  type="text"
                  className="form-control"
                  value={editing.wantedInExchange}
                  onChange={(e) => setEditing({ ...editing, wantedInExchange: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
