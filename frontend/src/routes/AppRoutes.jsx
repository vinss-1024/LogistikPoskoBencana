import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { getDefaultRouteByRole, useAuth } from '../context/AuthContext';

// Auth
import Login from '../pages/auth/Login';
// Admin Gudang
import Dashboard from '../pages/admin/Dashboard';
import DaftarPengiriman from '../pages/admin/DaftarPengiriman';
import BuatPengiriman from '../pages/admin/BuatPengiriman';
import DetailPengiriman from '../pages/admin/DetailPengiriman';
import DaftarPosko from '../pages/admin/DaftarPosko';
import DetailPosko from '../pages/admin/DetailPosko';
import BahanStok from '../pages/admin/BahanStok';
import LogAktivitas from '../pages/admin/LogAktivitas';
import ManajemenPengguna from '../pages/admin/ManajemenPengguna';
// Pengirim
import DaftarTugas from '../pages/pengirim/DaftarTugas';
import DetailTugas from '../pages/pengirim/DetailTugas';
// Koordinator Posko
import Koordinator from '../pages/koordinator/Koordinator';

function DefaultRedirect() {
  const { isAuthenticated, user, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteByRole(user.nama_role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DefaultRedirect />} />
      <Route path="/login" element={<Login />} />

      {/* Route khusus Admin */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>} />
      <Route path="/admin/pengiriman" element={<ProtectedRoute allowedRoles={['admin']}><DaftarPengiriman /></ProtectedRoute>} />
      <Route path="/admin/pengiriman/buat" element={<ProtectedRoute allowedRoles={['admin']}><BuatPengiriman /></ProtectedRoute>} />
      <Route path="/admin/pengiriman/:id" element={<ProtectedRoute allowedRoles={['admin']}><DetailPengiriman /></ProtectedRoute>} />
      <Route path="/admin/posko" element={<ProtectedRoute allowedRoles={['admin']}><DaftarPosko /></ProtectedRoute>} />
      <Route path="/admin/posko/:id" element={<ProtectedRoute allowedRoles={['admin']}><DetailPosko /></ProtectedRoute>} />
      <Route path="/admin/bahan-stok" element={<ProtectedRoute allowedRoles={['admin']}><BahanStok /></ProtectedRoute>} />
      <Route path="/admin/log-aktivitas" element={<ProtectedRoute allowedRoles={['admin']}><LogAktivitas /></ProtectedRoute>} />
      <Route path="/admin/pengguna" element={<ProtectedRoute allowedRoles={['admin']}><ManajemenPengguna /></ProtectedRoute>} />

      {/* Route khusus Pengirim */}
      <Route path="/pengirim/tugas" element={<ProtectedRoute allowedRoles={['pengirim']}><DaftarTugas /></ProtectedRoute>} />
      <Route path="/pengirim/tugas/:id" element={<ProtectedRoute allowedRoles={['pengirim']}><DetailTugas /></ProtectedRoute>} />

      {/* Route khusus Koordinator Posko */}
      <Route path="/koordinator" element={<ProtectedRoute allowedRoles={['koordinator']}><Koordinator /></ProtectedRoute>} />

      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );
}
