import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X, Shield, LogOut, User, Repeat, Recycle, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, isFirebaseConfigured, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate('/');
  }

  const closeMenu = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <Leaf size={20} />
          </span>
          <span>EcoLoop</span>
          <span className={`mode-pill ${isFirebaseConfigured ? 'live' : ''}`}>
            {isFirebaseConfigured ? 'Firebase Live' : 'Demo Mode'}
          </span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link" end>
            Home
          </NavLink>
          <NavLink to="/products" className="nav-link">
            <Package size={16} /> Products
          </NavLink>
          <NavLink to="/recycling" className="nav-link">
            <Recycle size={16} /> Recycling
          </NavLink>
          {user && (
            <>
              <NavLink to="/exchanges" className="nav-link">
                <Repeat size={16} /> Exchanges
              </NavLink>
              <NavLink to="/dashboard" className="nav-link">
                Dashboard
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link">
              <Shield size={16} /> Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/profile" className="btn btn-outline btn-sm">
                <User size={15} /> {user.name}
              </Link>
              <button onClick={handleLogout} className="btn btn-primary btn-sm">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="mobile-drawer">
          <NavLink to="/" className="nav-link" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/products" className="nav-link" onClick={closeMenu}>
            Products
          </NavLink>
          <NavLink to="/recycling" className="nav-link" onClick={closeMenu}>
            Recycling Info
          </NavLink>
          {user && (
            <>
              <NavLink to="/exchanges" className="nav-link" onClick={closeMenu}>
                Exchanges
              </NavLink>
              <NavLink to="/dashboard" className="nav-link" onClick={closeMenu}>
                Dashboard
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                Profile ({user.name})
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link" onClick={closeMenu}>
              Admin Panel
            </NavLink>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {user ? (
              <button onClick={handleLogout} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu} style={{ flex: 1 }}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu} style={{ flex: 1 }}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
