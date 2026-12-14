import { MapPin, Repeat, Sparkles } from 'lucide-react';

export default function ProductCard({ product, currentUserId, onRequestExchange, onEdit, onDelete }) {
  const isOwner = currentUserId && product.ownerId === currentUserId;
  const isAvailable = product.status === 'available';

  return (
    <div className="product-card">
      <img
        src={product.imageUrl || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80'}
        alt={product.title}
        className="product-img"
      />
      <div className="product-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
          <span className="badge badge-green">{product.category}</span>
          <span className={`badge ${isAvailable ? 'badge-blue' : 'badge-gray'}`}>
            {isAvailable ? product.condition : 'Exchanged'}
          </span>
        </div>

        <h3 className="product-title">{product.title}</h3>
        <p className="product-meta" style={{ flex: 1 }}>
          {product.description}
        </p>

        <div className="product-meta" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>
            <Sparkles size={13} style={{ display: 'inline', marginRight: 4 }} />
            <strong>Material:</strong> {product.ecoMaterial}
          </span>
          <span>
            <Repeat size={13} style={{ display: 'inline', marginRight: 4 }} />
            <strong>Wants:</strong> {product.wantedInExchange}
          </span>
          <span>
            <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
            {product.ownerName} • {product.location || 'India'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {onRequestExchange && !isOwner && isAvailable && (
            <button
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
              onClick={() => onRequestExchange(product)}
            >
              <Repeat size={14} /> Request Exchange
            </button>
          )}
          {isOwner && (
            <span className="badge badge-amber" style={{ alignSelf: 'center' }}>
              Your Listing
            </span>
          )}
          {onEdit && isOwner && (
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onEdit(product)}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              className="btn btn-danger-outline btn-sm"
              onClick={() => onDelete(product.id)}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
