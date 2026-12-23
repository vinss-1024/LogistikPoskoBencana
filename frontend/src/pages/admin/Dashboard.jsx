import { useCallback, useEffect, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { apiRequest } from '../../services/api';
import { formatDate } from '../../utils/format';
import DashboardDesktop from './views/DashboardDesktop';
import DashboardMobile from './views/DashboardMobile';

const EMPTY_RINGKASAN = {
  total_posko_aktif: 0,
  total_pengungsi_aktif: 0,
  total_bahan: 0,
  total_pengiriman: 0,
  pengiriman_per_status: {
    direncanakan: 0,
    dalam_perjalanan: 0,
    terkirim: 0,
    dikonfirmasi: 0,
    ada_selisih: 0,
    dibatalkan: 0,
  },
  belum_terkonfirmasi: 0,
  total_item_selisih: 0,
  permintaan_menunggu: 0,
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    ringkasan: EMPTY_RINGKASAN,
    pengiriman_terbaru: [],
    pengiriman_belum_terkonfirmasi: [],
    posko_belum_terlayani: [],
    daftar_selisih: [],
  });

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/dashboard/admin');
      setData({
        ringkasan: { ...EMPTY_RINGKASAN, ...(res.data?.ringkasan || {}) },
        pengiriman_terbaru: res.data?.pengiriman_terbaru || [],
        pengiriman_belum_terkonfirmasi: res.data?.pengiriman_belum_terkonfirmasi || [],
        posko_belum_terlayani: res.data?.posko_belum_terlayani || [],
        daftar_selisih: res.data?.daftar_selisih || [],
      });
    } catch (err) {
      setError(err.message || 'Gagal memuat data dashboard admin.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const r = data.ringkasan;
  const perStatus = r.pengiriman_per_status || EMPTY_RINGKASAN.pengiriman_per_status;

  const s = {
    loading,
    error,
    reload: fetchDashboard,
    poskoAktifCount: r.total_posko_aktif,
    totalPengungsiAktif: r.total_pengungsi_aktif,
    totalBahan: r.total_bahan,
    totalPengiriman: r.total_pengiriman,
    belumTerkonfirmasiCount: r.belum_terkonfirmasi,
    permintaanMenungguCount: r.permintaan_menunggu,
    selisihCount: r.total_item_selisih,
    countDirencanakan: perStatus.direncanakan || 0,
    countPerjalanan: perStatus.dalam_perjalanan || 0,
    countTerkirim: perStatus.terkirim || 0,
    countDikonfirmasi: perStatus.dikonfirmasi || 0,
    countAdaSelisih: perStatus.ada_selisih || 0,
    countDibatalkan: perStatus.dibatalkan || 0,
    recent: data.pengiriman_terbaru.map((p) => ({
      ...p,
      tanggalLabel: formatDate(p.tanggal_dibuat),
    })),
    unconfirmed: data.pengiriman_belum_terkonfirmasi,
    poskoBelumTerlayani: data.posko_belum_terlayani,
    selisihItems: data.daftar_selisih,
  };

  return <ResponsivePage desktop={<DashboardDesktop s={s} />} mobile={<DashboardMobile s={s} />} />;
}
