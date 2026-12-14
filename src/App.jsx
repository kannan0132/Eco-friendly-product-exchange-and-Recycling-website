import { useCallback, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Products from './pages/Products';
import UploadProduct from './pages/UploadProduct';
import Exchanges from './pages/Exchanges';
import Recycling from './pages/Recycling';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login notify={notify} />} />
              <Route path="/register" element={<Register notify={notify} />} />
              <Route path="/products" element={<Products notify={notify} />} />
              <Route path="/recycling" element={<Recycling notify={notify} />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard notify={notify} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile notify={notify} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upload-product"
                element={
                  <ProtectedRoute>
                    <UploadProduct notify={notify} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/exchanges"
                element={
                  <ProtectedRoute>
                    <Exchanges notify={notify} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboard notify={notify} />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <Toast toast={toast} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
