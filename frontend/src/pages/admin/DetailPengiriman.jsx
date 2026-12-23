import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { apiRequest, getAssetUrl } from '../../services/api';
import { formatDate, formatDateTime, formatShortTime } from '../../utils/format';
import DetailPengirimanDesktop from './views/DetailPengirimanDesktop';
import DetailPengirimanMobile from './views/DetailPengirimanMobile';

export default function DetailPengiriman() {
  const { id } = useParams();
  const dc = useDoubleConfirm();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [raw, setRaw] = useState(null);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/pengiriman/${id}`);
      setRaw(res.data || null);
    } catch (err) {
      setError(err.message || 'Gagal memuat detail pengiriman.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const askCancel = () => {
    if (!raw || raw.status !== 'direncanakan') return;
    setActionError('');
    setFeedback('');

    dc.ask({
      step1Title: 'Konfirmasi Awal Batalkan Pengiriman',
      step1Desc: `Apakah Anda yakin ingin membatalkan pengiriman #${raw.id_pengiriman} ke ${raw.nama_posko}?`,
      step2Title: 'Konfirmasi Akhir Batalkan Pengiriman',
      step2Desc: 'Status pengiriman akan berubah menjadi "dibatalkan" dan seluruh stok barang yang dikirim akan dikembalikan ke gudang.',
      summary: `Pengiriman #${raw.id_pengiriman} • Tujuan: ${raw.nama_posko} • Pengirim: ${raw.nama_pengirim}`,
      risk: 'error',
      confirmLabel: 'Ya, Batalkan Pengiriman',
      onConfirm: async () => {
        setCancelling(true);
        setActionError('');
        try {
          const res = await apiRequest(`/pengiriman/${raw.id_pengiriman}/batal`, {
            method: 'PATCH',
          });
          setRaw(res.data);
          setFeedback(res.message || 'Pengiriman berhasil dibatalkan dan stok gudang telah dikembalikan.');
        } catch (err) {
          setActionError(err.message || 'Gagal membatalkan pengiriman.');
        } finally {
          setCancelling(false);
        }
      },
    });
  };

  // Gabungkan detail_pengiriman + detail_konfirmasi (jika sudah dikonfirmasi)
  const detailKonfMap = new Map();
  if (raw?.konfirmasi?.items) {
    for (const dk of raw.konfirmasi.items) {
      detailKonfMap.set(dk.id_detail_pengiriman, dk);
    }
  }

  const mappedItems = (raw?.items || []).map((it) => {
    const dk = detailKonfMap.get(it.id_detail_pengiriman);
    return {
      ...it,
      jumlah_diterima: dk ? dk.jumlah_diterima : null,
      selisih: dk ? dk.selisih : 0,
      catatan_selisih: dk ? dk.catatan_selisih : null,
    };
  });

  const mappedBukti = (raw?.bukti || []).map((b) => ({
    ...b,
    urlFoto: getAssetUrl(b.path_foto),
    waktuLabel: formatDateTime(b.waktu_upload),
    latlng:
      b.latitude !== null && b.longitude !== null
        ? `${b.latitude}, ${b.longitude}`
        : '—',
  }));

  const d = raw
    ? {
        ...raw,
        tanggalLabel: formatDate(raw.tanggal_dibuat),
        dibuatLabel: formatDateTime(raw.tanggal_dibuat),
        berangkatLabel: raw.waktu_berangkat ? formatDateTime(raw.waktu_berangkat) : '—',
        tibaLabel: raw.waktu_tiba ? formatDateTime(raw.waktu_tiba) : '—',
        times: {
          direncanakan: formatShortTime(raw.tanggal_dibuat),
          dalam_perjalanan: raw.waktu_berangkat ? formatShortTime(raw.waktu_berangkat) : '',
          terkirim: raw.waktu_tiba ? formatShortTime(raw.waktu_tiba) : '',
          final: raw.konfirmasi?.waktu_konfirmasi ? formatShortTime(raw.konfirmasi.waktu_konfirmasi) : '',
        },
        items: mappedItems,
        bukti: mappedBukti,
      }
    : null;

  const s = {
    id,
    loading,
    error,
    reload: fetchDetail,
    d,
    cancelling,
    actionError,
    feedback,
    clearFeedback: () => setFeedback(''),
    askCancel,
    dc,
  };

  return (
    <ResponsivePage
      desktop={<DetailPengirimanDesktop s={s} />}
      mobile={<DetailPengirimanMobile s={s} />}
    />
  );
}
