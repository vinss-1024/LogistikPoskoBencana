import { useCallback, useEffect, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { apiRequest } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import LogAktivitasDesktop from './views/LogAktivitasDesktop';
import LogAktivitasMobile from './views/LogAktivitasMobile';

function getAksiTone(aksi) {
  const upper = String(aksi || '').toUpperCase();
  if (upper.includes('DELETE') || upper.includes('CANCEL') || upper.includes('BATAL') || upper.includes('HAPUS')) {
    return 'error';
  }
  if (upper.includes('CREATE') || upper.includes('TERKIRIM') || upper.includes('KONFIRMASI')) {
    return 'success';
  }
  if (upper.includes('STOK') || upper.includes('STATUS')) {
    return 'warning';
  }
  return 'info';
}

export default function LogAktivitas() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 50, total_pages: 1 });

  const [search, setSearch] = useState('');
  const [namaTabel, setNamaTabel] = useState('');
  const [page, setPage] = useState(1);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      qs.set('page', String(page));
      qs.set('limit', '50');
      if (search.trim()) qs.set('search', search.trim());
      if (namaTabel) qs.set('nama_tabel', namaTabel);

      const res = await apiRequest(`/logs?${qs.toString()}`);
      const items = (res.data?.items || []).map((it) => ({
        ...it,
        tone: getAksiTone(it.aksi),
        waktuLabel: formatDateTime(it.waktu),
      }));
      setLogs(items);
      setPagination(res.data?.pagination || { total: items.length, page, limit: 50, total_pages: 1 });
    } catch (err) {
      setError(err.message || 'Gagal memuat log aktivitas.');
    } finally {
      setLoading(false);
    }
  }, [page, search, namaTabel]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLogs();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handleTabelChange = (val) => {
    setNamaTabel(val);
    setPage(1);
  };

  const s = {
    loading,
    error,
    reload: fetchLogs,
    logs,
    pagination,
    search,
    setSearch: handleSearchChange,
    namaTabel,
    setNamaTabel: handleTabelChange,
    page,
    setPage,
  };

  return <ResponsivePage desktop={<LogAktivitasDesktop s={s} />} mobile={<LogAktivitasMobile s={s} />} />;
}
