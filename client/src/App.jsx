import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import api, { messageOf } from './api.js';
import AuthPage from './pages/AuthPage.jsx';
import ProviderDashboard from './pages/ProviderDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

function Protected({ children, role }) {
  const { user, loading } = useSession();
  const location = useLocation();
  if (loading) return <div className="screen-loader"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/portal'} replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('portal-user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('portal-token')));

  useEffect(() => {
    const logout = () => { setUser(null); setLoading(false); };
    window.addEventListener('portal:logout', logout);
    const token = localStorage.getItem('portal-token');
    if (!token) setLoading(false);
    else api.get('/auth/me').then(({ data }) => {
      setUser(data.user);
      localStorage.setItem('portal-user', JSON.stringify(data.user));
    }).catch(() => setUser(null)).finally(() => setLoading(false));
    return () => window.removeEventListener('portal:logout', logout);
  }, []);

  const signIn = (data) => {
    localStorage.setItem('portal-token', data.token);
    localStorage.setItem('portal-user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('portal-user', JSON.stringify(updated));
  };
  const signOut = () => {
    localStorage.removeItem('portal-token');
    localStorage.removeItem('portal-user');
    setUser(null);
    toast.success('You have been signed out.');
  };

  return <SessionContext.Provider value={{ user, loading, signIn, updateUser, signOut }}>
    <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: 12, fontFamily: 'DM Sans' } }} />
    <Routes>
      <Route path="/" element={<AuthPage mode="welcome" />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/portal/*" element={<Protected role="provider"><ProviderDashboard /></Protected>} />
      <Route path="/admin/*" element={<Protected role="admin"><AdminDashboard /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </SessionContext.Provider>;
}

export { api, messageOf };
