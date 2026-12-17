import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import { getPoskoList } from '../../data/posko';
import { getPengirimanList } from '../../data/pengiriman';
import DaftarPengirimanDesktop from './views/DaftarPengirimanDesktop';
import DaftarPengirimanMobile from './views/DaftarPengirimanMobile';

export default function DaftarPengiriman() {
  const location = useLocation();
  const [q, setQ] = useState('');
  const [posko, setPosko] = useState('');
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState(location.state?.feedback || '');

  const allPengiriman = useMemo(() => getPengirimanList(), []);
  const poskoOptions = useMemo(() => getPoskoList().map((p) => p.nama), []);

  const query = q.trim().toLowerCase();
  const rows = allPengiriman.filter(
    (p) =>
      (!query ||
        `#${p.kode}`.toLowerCase().includes(query) ||
        p.posko.toLowerCase().includes(query) ||
        p.pengirim.toLowerCase().includes(query)) &&
      (!posko || p.posko === posko) &&
      (!status || p.status === status),
  );
  const s = {
    q, setQ, posko, setPosko, status, setStatus,
    poskoOptions, rows, feedback, clearFeedback: () => setFeedback(''),
  };

  return <ResponsivePage desktop={<DaftarPengirimanDesktop s={s} />} mobile={<DaftarPengirimanMobile s={s} />} />;
}
