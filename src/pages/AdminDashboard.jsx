import { useEffect, useState } from 'react';
import { Shield, Trash2, Users, Package, Repeat, Truck, Recycle, Plus } from 'lucide-react';
import {
  getUsers,
  deleteUserRecord,
  getProducts,
  deleteProduct,
  getExchanges,
  updateExchangeStatus,
  deleteExchange,
  getPickupRequests,
  updatePickupStatus,
  deletePickupRequest,
  getRecyclingContent,
  createRecyclingContent,
  deleteRecyclingContent,
} from '../services/store';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard({ notify }) {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [recycling, setRecycling] = useState([]);

  const [newGuide, setNewGuide] = useState({
    category: 'Plastics',
    materialName: '',
    binColor: 'Blue Bin',
    stepsText: '',
    avoid: '',
    impactNote: '',
  });

  async function loadAll() {
    const [u, p, e, pk, r] = await Promise.all([
      getUsers(currentUser),
      getProducts(),
      getExchanges(currentUser),
      getPickupRequests(currentUser),
      getRecyclingContent(),
    ]);
    setUsers(u);
    setProducts(p);
    setExchanges(e);
    setPickups(pk);
    setRecycling(r);
  }

  useEffect(() => {
    loadAll();
  }, [currentUser]);

  async function handleDeleteUser(uid) {
    if (uid === currentUser.uid) {
      notify('You cannot delete your own active admin account.', 'error');
      return;
    }
    await deleteUserRecord(uid, currentUser);
    notify('User removed.');
    loadAll();
  }

  async function handleDeleteProduct(id) {
    await deleteProduct(id, currentUser);
    notify('Product listing removed.');
    loadAll();
  }

  async function handleExchangeStatus(ex, status) {
    await updateExchangeStatus(ex.id, status, ex.productId, currentUser);
    notify(`Exchange updated to ${status}.`);
    loadAll();
  }

  async function handleDeleteExchange(id) {
    await deleteExchange(id, currentUser);
    notify('Exchange record deleted.');
    loadAll();
  }

  async function handlePickupStatus(id, status) {
    await updatePickupStatus(id, status, currentUser);
    notify(`Pickup status updated to ${status}.`);
    loadAll();
  }

  async function handleDeletePickup(id) {
    await deletePickupRequest(id, currentUser);
    notify('Pickup request deleted.');
    loadAll();
  }

  async function handleAddRecycling(e) {
    e.preventDefault();
    const preparationSteps = newGuide.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    await createRecyclingContent(
      {
        category: newGuide.category,
        materialName: newGuide.materialName,
        binColor: newGuide.binColor,
        recyclable: true,
        preparationSteps,
        avoid: newGuide.avoid,
        impactNote: newGuide.impactNote,
      },
      currentUser
    );
    notify('Recycling guideline added!');
    setNewGuide({
      category: 'Plastics',
      materialName: '',
      binColor: 'Blue Bin',
      stepsText: '',
      avoid: '',
      impactNote: '',
    });
    loadAll();
  }

  async function handleDeleteRecycling(id) {
    await deleteRecyclingContent(id, currentUser);
    notify('Recycling guideline removed.');
    loadAll();
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={26} color="#2d6a4f" /> Admin Control Panel
          </h1>
          <p className="page-subtitle">
            Manage community users, product listings, exchange requests, pickups, and recycling guides
          </p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <Users size={20} color="#2d6a4f" />
          <h2 style={{ fontSize: '1.5rem', marginTop: 6 }}>{users.length}</h2>
          <p className="product-meta">Total Users</p>
        </div>
        <div className="card">
          <Package size={20} color="#2d6a4f" />
          <h2 style={{ fontSize: '1.5rem', marginTop: 6 }}>{products.length}</h2>
          <p className="product-meta">Listed Products</p>
        </div>
        <div className="card">
          <Repeat size={20} color="#d97706" />
          <h2 style={{ fontSize: '1.5rem', marginTop: 6 }}>{exchanges.length}</h2>
          <p className="product-meta">Exchange Requests</p>
        </div>
        <div className="card">
          <Truck size={20} color="#2d6a4f" />
          <h2 style={{ fontSize: '1.5rem', marginTop: 6 }}>{pickups.length}</h2>
          <p className="product-meta">Pickup Requests</p>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Users ({users.length})
        </button>
        <button className={`tab-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
          Products ({products.length})
        </button>
        <button className={`tab-btn ${tab === 'exchanges' ? 'active' : ''}`} onClick={() => setTab('exchanges')}>
          Exchanges ({exchanges.length})
        </button>
        <button className={`tab-btn ${tab === 'pickups' ? 'active' : ''}`} onClick={() => setTab('pickups')}>
          Pickups ({pickups.length})
        </button>
        <button className={`tab-btn ${tab === 'recycling' ? 'active' : ''}`} onClick={() => setTab('recycling')}>
          Recycling Content ({recycling.length})
        </button>
      </div>

      {tab === 'users' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Location</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.uid}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.location || '—'}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-blue' : 'badge-green'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    {u.role !== 'admin' && (
                      <button
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleDeleteUser(u.uid)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.title}</strong></td>
                  <td>{p.category}</td>
                  <td>{p.ownerName}</td>
                  <td>
                    <span className={`badge ${p.status === 'available' ? 'badge-green' : 'badge-gray'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDeleteProduct(p.id)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'exchanges' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Requested Item</th>
                <th>Offered Item</th>
                <th>Requester → Owner</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exchanges.map((ex) => (
                <tr key={ex.id}>
                  <td><strong>{ex.productTitle}</strong></td>
                  <td>{ex.offeredItem}</td>
                  <td>{ex.requesterName} → {ex.ownerName}</td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '4px 8px', width: 'auto' }}
                      value={ex.status}
                      onChange={(e) => handleExchangeStatus(ex, e.target.value)}
                    >
                      <option value="pending">pending</option>
                      <option value="accepted">accepted</option>
                      <option value="completed">completed</option>
                      <option value="rejected">rejected</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDeleteExchange(ex.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'pickups' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Category & Weight</th>
                <th>Address</th>
                <th>Preferred Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pickups.map((pk) => (
                <tr key={pk.id}>
                  <td>
                    <strong>{pk.userName}</strong>
                    <div className="product-meta">{pk.phone}</div>
                  </td>
                  <td>{pk.category} ({pk.estimatedWeightKg} kg)</td>
                  <td>{pk.address}</td>
                  <td>{pk.preferredDate}</td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '4px 8px', width: 'auto' }}
                      value={pk.status}
                      onChange={(e) => handlePickupStatus(pk.id, e.target.value)}
                    >
                      <option value="pending">pending</option>
                      <option value="scheduled">scheduled</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDeletePickup(pk.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'recycling' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h2 style={{ fontSize: '1.15rem', color: 'var(--primary-dark)', marginBottom: 14 }}>
              <Recycle size={18} style={{ display: 'inline', marginRight: 6 }} />
              Add Recycling Guideline
            </h2>
            <form onSubmit={handleAddRecycling}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newGuide.category}
                    onChange={(e) => setNewGuide({ ...newGuide, category: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bin / Drop-off</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newGuide.binColor}
                    onChange={(e) => setNewGuide({ ...newGuide, binColor: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Material Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={newGuide.materialName}
                  onChange={(e) => setNewGuide({ ...newGuide, materialName: e.target.value })}
                  placeholder="e.g., Tetra Pak Cartons"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Preparation Steps (one per line)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={newGuide.stepsText}
                  onChange={(e) => setNewGuide({ ...newGuide, stepsText: e.target.value })}
                  placeholder="Rinse carton&#10;Flatten and fold corners"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">What to Avoid</label>
                <input
                  type="text"
                  className="form-control"
                  value={newGuide.avoid}
                  onChange={(e) => setNewGuide({ ...newGuide, avoid: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Environmental Impact Note</label>
                <input
                  type="text"
                  className="form-control"
                  value={newGuide.impactNote}
                  onChange={(e) => setNewGuide({ ...newGuide, impactNote: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Publish Guideline
              </button>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recycling.map((r) => (
              <div key={r.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <span className="badge badge-green" style={{ marginBottom: 6 }}>{r.category}</span>
                  <h3 style={{ fontSize: '1rem', color: 'var(--primary-dark)' }}>{r.materialName}</h3>
                  <p className="product-meta">{r.binColor}</p>
                </div>
                <button
                  className="btn btn-danger-outline btn-sm"
                  style={{ alignSelf: 'center' }}
                  onClick={() => handleDeleteRecycling(r.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
