import { Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Leaf size={18} />
          <strong>EcoLoop</strong>
          <span>— Circular Product Exchange & Responsible Recycling</span>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Link to="/products">Browse Products</Link>
          <Link to="/recycling">Recycling Guide</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>
      </div>
    </footer>
  );
}
