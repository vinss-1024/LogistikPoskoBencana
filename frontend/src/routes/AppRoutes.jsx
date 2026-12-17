import { Navigate, Route, Routes } from 'react-router-dom';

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

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<Dashboard />} />
      <Route path="/admin/pengiriman" element={<DaftarPengiriman />} />
      <Route path="/admin/pengiriman/buat" element={<BuatPengiriman />} />
      <Route path="/admin/pengiriman/:kode" element={<DetailPengiriman />} />
      <Route path="/admin/posko" element={<DaftarPosko />} />
      <Route path="/admin/posko/:slug" element={<DetailPosko />} />
      <Route path="/admin/bahan-stok" element={<BahanStok />} />
      <Route path="/admin/log-aktivitas" element={<LogAktivitas />} />
      <Route path="/admin/pengguna" element={<ManajemenPengguna />} />

      <Route path="/pengirim/tugas" element={<DaftarTugas />} />
      <Route path="/pengirim/tugas/:kode" element={<DetailTugas />} />

      <Route path="/koordinator" element={<Koordinator />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
