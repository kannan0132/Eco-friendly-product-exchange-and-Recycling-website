import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Recycle, Repeat, ShieldCheck } from 'lucide-react';
import { getProducts } from '../services/store';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    getProducts().then((list) => setFeatured(list.slice(0, 3)));
  }, []);

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="badge badge-green" style={{ marginBottom: 14 }}>
            <Leaf size={13} /> Circular Economy Community
          </span>
          <h1>Swap Eco-Friendly Goods. Recycle Responsibly.</h1>
          <p>
            Give sustainable products a second life through direct community exchanges, learn
            how to sort every material properly, and schedule certified recycling pickups.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/products" className="btn" style={{ background: '#fff', color: '#1b4332' }}>
              Explore Products <ArrowRight size={16} />
            </Link>
            <Link
              to="/recycling"
              className="btn"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
            >
              Recycling Guide & Pickup
            </Link>
          </div>
        </div>

        <div className="hero-stats">
          <div className="hero-stat-box">
            <strong>100%</strong>
            <span>Zero-money direct product swaps</span>
          </div>
          <div className="hero-stat-box">
            <strong>6+</strong>
            <span>Detailed recycling categories</span>
          </div>
          <div className="hero-stat-box">
            <strong>Doorstep</strong>
            <span>Recyclable waste pickup requests</span>
          </div>
          <div className="hero-stat-box">
            <strong>Verified</strong>
            <span>Admin-moderated safe community</span>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: 38 }}>
        <div className="grid-3">
          <div className="card">
            <Repeat size={28} color="#2d6a4f" style={{ marginBottom: 10 }} />
            <h3 style={{ marginBottom: 6 }}>1. List & Exchange</h3>
            <p className="product-meta">
              Upload eco-friendly items you no longer need and swap them with neighbors for
              things you will actually use.
            </p>
          </div>
          <div className="card">
            <Recycle size={28} color="#2d6a4f" style={{ marginBottom: 10 }} />
            <h3 style={{ marginBottom: 6 }}>2. Sort & Recycle</h3>
            <p className="product-meta">
              Search any material—plastics, e-waste, glass, textiles—to check preparation steps
              and schedule a pickup.
            </p>
          </div>
          <div className="card">
            <ShieldCheck size={28} color="#2d6a4f" style={{ marginBottom: 10 }} />
            <h3 style={{ marginBottom: 6 }}>3. Track Eco Impact</h3>
            <p className="product-meta">
              Manage your listings, exchange history, and pickup status from your personal
              dashboard.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="page-header">
          <div>
            <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
              Featured Eco Listings
            </h2>
            <p className="page-subtitle">Latest sustainable items available for exchange</p>
          </div>
          <Link to="/products" className="btn btn-outline btn-sm">
            View All Listings <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid-3">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currentUserId={user?.uid}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
