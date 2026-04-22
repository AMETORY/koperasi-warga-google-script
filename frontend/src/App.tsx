import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Anggota from './pages/Anggota';
import Simpanan from './pages/Simpanan';
import Pinjaman from './pages/Pinjaman';
import Laporan from './pages/Laporan';
import { authService } from './services/api';
import { useAppStore } from './stores/useAppStore';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAppStore();
  const token = authService.isLoggedIn();
  
  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const { user, setUser } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = authService.isLoggedIn();
    if (token && !user) {
      setUser({ nama: 'Admin', role: 'admin', hp: '' });
    }
    setLoading(false);
  }, [user, setUser]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="anggota" element={<Anggota />} />
        <Route path="simpanan" element={<Simpanan />} />
        <Route path="pinjaman" element={<Pinjaman />} />
        <Route path="laporan" element={<Laporan />} />
      </Route>
    </Routes>
  );
}