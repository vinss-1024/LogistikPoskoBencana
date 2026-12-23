import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import { apiRequest } from '../../services/api';
import DaftarPoskoDesktop from './views/DaftarPoskoDesktop';
import DaftarPoskoMobile from './views/DaftarPoskoMobile';

export default function DaftarPosko() {
  const location = useLocation();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState(location.state?.feedback || '');
  const [allPosko, setAllPosko] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosko = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/posko');
      setAllPosko(res.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar posko.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosko();
  }, [fetchPosko]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allPosko.filter((p) => {
      const matchQuery =
        !query ||
        (p.nama_posko || '').toLowerCase().includes(query) ||
        (p.alamat || '').toLowerCase().includes(query) ||
        (p.desa_kecamatan || '').toLowerCase().includes(query) ||
        (p.nama_koordinator || '').toLowerCase().includes(query);
      const matchStatus = !status || p.status_posko === status;
      return matchQuery && matchStatus;
    });
  }, [allPosko, q, status]);

  const s = {
    q,
    setQ,
    status,
    setStatus,
    rows,
    loading,
    error,
    reload: fetchPosko,
    feedback,
    clearFeedback: () => setFeedback(''),
  };

  return <ResponsivePage desktop={<DaftarPoskoDesktop s={s} />} mobile={<DaftarPoskoMobile s={s} />} />;
}
