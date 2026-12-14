import { useEffect, useState } from 'react';
import { Check, X, CheckCheck, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getExchanges, updateExchangeStatus } from '../services/store';

function statusBadge(status) {
  switch (status) {
    case 'accepted':
      return 'badge-blue';
    case 'completed':
      return 'badge-green';
    case 'rejected':
      return 'badge-red';
    default:
      return 'badge-amber';
  }
}

export default function Exchanges({ notify }) {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [tab, setTab] = useState('received');

  async function loadExchanges() {
    const list = await getExchanges(user);
    setExchanges(list);
  }

  useEffect(() => {
    loadExchanges();
  }, [user]);

  const received = exchanges.filter((e) => e.ownerId === user.uid);
  const sent = exchanges.filter((e) => e.requesterId === user.uid);
  const history = exchanges.filter(
    (e) =>
      (e.ownerId === user.uid || e.requesterId === user.uid) &&
      (e.status === 'completed' || e.status === 'rejected')
  );

  async function handleStatus(ex, newStatus) {
    try {
      await updateExchangeStatus(ex.id, newStatus, ex.productId, user);
      notify(`Exchange request marked as ${newStatus}.`);
      loadExchanges();
    } catch (err) {
      notify(err.message || 'Action not permitted.', 'error');
    }
  }

  const displayed =
    tab === 'received' ? received : tab === 'sent' ? sent : history;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Exchange Center</h1>
          <p className="page-subtitle">
            Review incoming swap offers, track sent requests, and view exchange history
          </p>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${tab === 'received' ? 'active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received Requests ({received.length})
        </button>
        <button
          className={`tab-btn ${tab === 'sent' ? 'active' : ''}`}
          onClick={() => setTab('sent')}
        >
          Sent Requests ({sent.length})
        </button>
        <button
          className={`tab-btn ${tab === 'history' ? 'active' : ''}`}
          onClick={() => setTab('history')}
        >
          Exchange History ({history.length})
        </button>
      </div>

      {displayed.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 38 }}>
          <Clock size={26} color="#52665a" style={{ margin: '0 auto 10px' }} />
          <p className="product-meta">No exchange records in this tab yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {displayed.map((ex) => (
            <div
              key={ex.id}
              className="card"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: '1 1 320px' }}>
                <img
                  src={ex.productImage || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80'}
                  alt={ex.productTitle}
                  style={{ width: 76, height: 76, borderRadius: 10, objectFit: 'cover' }}
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontSize: '1.05rem', color: 'var(--primary-dark)' }}>
                      {ex.productTitle}
                    </h3>
                    <span className={`badge ${statusBadge(ex.status)}`} style={{ textTransform: 'capitalize' }}>
                      {ex.status}
                    </span>
                  </div>
                  <p className="product-meta">
                    <strong>Offered Item:</strong> {ex.offeredItem}
                  </p>
                  <p className="product-meta">
                    <strong>From:</strong> {ex.requesterName} → <strong>Owner:</strong> {ex.ownerName}
                  </p>
                  {ex.message && (
                    <p className="product-meta" style={{ marginTop: 4, fontStyle: 'italic' }}>
                      &ldquo;{ex.message}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ex.ownerId === user.uid && ex.status === 'pending' && (
                  <>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleStatus(ex, 'accepted')}
                    >
                      <Check size={15} /> Accept
                    </button>
                    <button
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleStatus(ex, 'rejected')}
                    >
                      <X size={15} /> Reject
                    </button>
                  </>
                )}

                {ex.status === 'accepted' &&
                  (ex.ownerId === user.uid || ex.requesterId === user.uid) && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleStatus(ex, 'completed')}
                    >
                      <CheckCheck size={15} /> Mark Completed
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
