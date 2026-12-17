import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import { getPoskoList } from '../../data/posko';
import DaftarPoskoDesktop from './views/DaftarPoskoDesktop';
import DaftarPoskoMobile from './views/DaftarPoskoMobile';

export default function DaftarPosko() {
  const location = useLocation();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState(location.state?.feedback || '');

  const allPosko = useMemo(() => getPoskoList(), []);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allPosko.filter((p) => {
      const matchQuery =
        !query ||
        p.nama.toLowerCase().includes(query) ||
        (p.alamat || '').toLowerCase().includes(query) ||
        (p.wilayah || '').toLowerCase().includes(query) ||
        (p.koordinator || '').toLowerCase().includes(query);
      const matchStatus = !status || (p.status || 'aktif') === status;
      return matchQuery && matchStatus;
    });
  }, [allPosko, q, status]);

  const s = { q, setQ, status, setStatus, rows, feedback, clearFeedback: () => setFeedback('') };
  return <ResponsivePage desktop={<DaftarPoskoDesktop s={s} />} mobile={<DaftarPoskoMobile s={s} />} />;
}
