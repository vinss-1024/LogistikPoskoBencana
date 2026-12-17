import { useMemo } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { getPoskoList } from '../../data/posko';
import { getPengirimanList } from '../../data/pengiriman';
import DashboardDesktop from './views/DashboardDesktop';
import DashboardMobile from './views/DashboardMobile';

export default function Dashboard() {
  const s = useMemo(() => {
    const poskoList = getPoskoList();
    const pengirimanList = getPengirimanList();

    const poskoAktifCount = poskoList.filter((p) => (p.status || 'aktif') === 'aktif').length;
    const unconfirmed = pengirimanList.filter((p) => p.status === 'dalam_perjalanan' || p.status === 'terkirim');
    const selisihList = pengirimanList.filter((p) => p.status === 'ada_selisih');

    const countDirencanakan = pengirimanList.filter((p) => p.status === 'direncanakan').length;
    const countPerjalanan = pengirimanList.filter((p) => p.status === 'dalam_perjalanan').length;
    const countDikonfirmasi = pengirimanList.filter((p) => p.status === 'dikonfirmasi').length;

    const recent = pengirimanList.slice(0, 3);

    const selisihItems = selisihList.flatMap((p) =>
      p.items
        .filter((it) => it.terima !== null && it.terima !== it.kirim)
        .map((it) => ({
          kode: p.kode,
          posko: p.posko,
          koordinator: p.koordinator,
          bahan: it.nama,
          kirim: it.kirim,
          terima: it.terima,
          unit: it.unit,
          diff: it.terima - it.kirim,
          catatan: p.catatanSelisih || '',
        })),
    );

    return {
      poskoAktifCount,
      unconfirmed,
      selisihCount: selisihList.length,
      countDirencanakan,
      countPerjalanan,
      countDikonfirmasi,
      recent,
      selisihItems,
    };
  }, []);

  return <ResponsivePage desktop={<DashboardDesktop s={s} />} mobile={<DashboardMobile s={s} />} />;
}
