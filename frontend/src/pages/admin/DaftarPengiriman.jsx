import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import { apiRequest } from '../../services/api';
import { formatDate } from '../../utils/format';
import DaftarPengirimanDesktop from './views/DaftarPengirimanDesktop';
import DaftarPengirimanMobile from './views/DaftarPengirimanMobile';

export default function DaftarPengiriman() {
  const location = useLocation();
  const [tab, setTab] = useState('pengiriman'); // 'pengiriman' | 'permintaan'
  const [q, setQ] = useState('');
  const [idPosko, setIdPosko] = useState('');
  const [status, setStatus] = useState('');
  const [permStatus, setPermStatus] = useState('');
  const [feedback, setFeedback] = useState(location.state?.feedback || '');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allPengiriman, setAllPengiriman] = useState([]);
  const [allPermintaan, setAllPermintaan] = useState([]);
  const [poskoOptions, setPoskoOptions] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [kirimRes, poskoRes, permRes] = await Promise.all([
        apiRequest('/pengiriman'),
        apiRequest('/posko'),
        apiRequest('/permintaan'),
      ]);
      setAllPengiriman(kirimRes.data || []);
      setPoskoOptions(poskoRes.data || []);
      setAllPermintaan(permRes.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar pengiriman dan permintaan posko.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allPengiriman
      .filter(
        (p) =>
          (!query ||
            `#${p.id_pengiriman}`.toLowerCase().includes(query) ||
            String(p.id_pengiriman).includes(query) ||
            (p.nama_posko || '').toLowerCase().includes(query) ||
            (p.nama_pengirim || '').toLowerCase().includes(query)) &&
          (!idPosko || String(p.id_posko) === String(idPosko)) &&
          (!status || p.status === status),
      )
      .map((p) => ({
        ...p,
        tanggalLabel: formatDate(p.tanggal_dibuat),
      }));
  }, [allPengiriman, q, idPosko, status]);

  const permintaanRows = useMemo(() => {
    return allPermintaan
      .filter(
        (pp) =>
          (!idPosko || String(pp.id_posko) === String(idPosko)) &&
          (!permStatus || pp.status === permStatus),
      )
      .map((pp) => ({
        ...pp,
        tanggalLabel: formatDate(pp.tanggal_permintaan),
      }));
  }, [allPermintaan, idPosko, permStatus]);

  const menungguCount = useMemo(
    () => allPermintaan.filter((pp) => pp.status === 'menunggu').length,
    [allPermintaan],
  );

  const s = {
    tab,
    setTab,
    loading,
    error,
    reload: fetchAll,
    q,
    setQ,
    idPosko,
    setIdPosko,
    status,
    setStatus,
    permStatus,
    setPermStatus,
    poskoOptions,
    rows,
    permintaanRows,
    menungguCount,
    feedback,
    clearFeedback: () => setFeedback(''),
  };

  return <ResponsivePage desktop={<DaftarPengirimanDesktop s={s} />} mobile={<DaftarPengirimanMobile s={s} />} />;
}
