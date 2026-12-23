import { useCallback, useEffect, useMemo, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { apiRequest } from '../../services/api';
import { formatDate } from '../../utils/format';
import DaftarTugasDesktop from './views/DaftarTugasDesktop';
import DaftarTugasMobile from './views/DaftarTugasMobile';

const ORDER_PRIORITY = {
  dalam_perjalanan: 0,
  direncanakan: 1,
  terkirim: 2,
  ada_selisih: 3,
  dikonfirmasi: 4,
  dibatalkan: 5,
};

export default function DaftarTugas() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rawTasks, setRawTasks] = useState([]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/pengiriman');
      setRawTasks(res.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar tugas pengiriman.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const s = useMemo(() => {
    const tasks = [...rawTasks]
      .sort((a, b) => (ORDER_PRIORITY[a.status] ?? 9) - (ORDER_PRIORITY[b.status] ?? 9))
      .map((t) => ({
        ...t,
        tanggalLabel: formatDate(t.tanggal_dibuat),
      }));

    const total = tasks.length;
    const direncanakan = tasks.filter((t) => t.status === 'direncanakan').length;
    const dalamPerjalanan = tasks.filter((t) => t.status === 'dalam_perjalanan').length;

    return {
      loading,
      error,
      reload: fetchTasks,
      tasks,
      total,
      direncanakan,
      dalamPerjalanan,
    };
  }, [rawTasks, loading, error, fetchTasks]);

  return <ResponsivePage desktop={<DaftarTugasDesktop s={s} />} mobile={<DaftarTugasMobile s={s} />} />;
}
