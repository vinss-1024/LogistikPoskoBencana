import { useMemo } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { getPengirimanList } from '../../data/pengiriman';
import DaftarTugasDesktop from './views/DaftarTugasDesktop';
import DaftarTugasMobile from './views/DaftarTugasMobile';

const ORDER_PRIORITY = {
  dalam_perjalanan: 0,
  direncanakan: 1,
  terkirim: 2,
  ada_selisih: 3,
  dikonfirmasi: 4,
};

export default function DaftarTugas() {
  const s = useMemo(() => {
    const tasks = getPengirimanList()
      .filter((p) => p.pengirim === 'Budi Santoso')
      .sort((a, b) => (ORDER_PRIORITY[a.status] ?? 9) - (ORDER_PRIORITY[b.status] ?? 9));

    const total = tasks.length;
    const direncanakan = tasks.filter((t) => t.status === 'direncanakan').length;
    const dalamPerjalanan = tasks.filter((t) => t.status === 'dalam_perjalanan').length;

    return { tasks, total, direncanakan, dalamPerjalanan };
  }, []);

  return <ResponsivePage desktop={<DaftarTugasDesktop s={s} />} mobile={<DaftarTugasMobile s={s} />} />;
}
