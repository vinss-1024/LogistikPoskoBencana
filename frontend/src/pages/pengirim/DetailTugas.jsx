import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { apiRequest, getAssetUrl } from '../../services/api';
import { formatDateTime, formatShortTime } from '../../utils/format';
import DetailTugasDesktop from './views/DetailTugasDesktop';
import DetailTugasMobile from './views/DetailTugasMobile';

const SUDAH_TIBA = ['terkirim', 'dikonfirmasi', 'ada_selisih', 'dibatalkan'];

export default function DetailTugas() {
  const { id } = useParams();
  const dc = useDoubleConfirm();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [raw, setRaw] = useState(null);

  const [starting, setStarting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [delivering, setDelivering] = useState(false);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [keterangan, setKeterangan] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState('');

  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await apiRequest(`/pengiriman/${id}`);
      setRaw(res.data || null);
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat detail tugas pengiriman.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const status = raw?.status || '';
  const alreadySent = SUDAH_TIBA.includes(status);
  const canStart = status === 'direncanakan' && !starting;
  const canUpload = status === 'dalam_perjalanan' && !uploading;
  const buktiCount = raw?.bukti?.length || 0;
  const canDeliver = status === 'dalam_perjalanan' && buktiCount > 0 && !delivering;

  const startJourney = async () => {
    if (!canStart || !raw) return;
    setActionError('');
    setFeedback('');
    setStarting(true);
    try {
      const res = await apiRequest(`/pengiriman/${raw.id_pengiriman}/mulai`, {
        method: 'PATCH',
      });
      setRaw(res.data);
      setFeedback(res.message || `Perjalanan pengiriman #${raw.id_pengiriman} telah dimulai.`);
    } catch (err) {
      setActionError(err.message || 'Gagal memulai perjalanan.');
    } finally {
      setStarting(false);
    }
  };

  const handleFileChange = (e) => {
    setActionError('');
    const files = Array.from(e.target.files || []);
    if (files.length > 5) {
      setActionError('Maksimal 5 foto yang dapat diunggah dalam satu kali pengiriman.');
      setSelectedFiles(files.slice(0, 5));
      return;
    }
    setSelectedFiles(files);
  };

  const captureGps = () => {
    setActionError('');
    setGpsMessage('');
    if (!navigator.geolocation) {
      setGpsMessage('Browser ini tidak mendukung pengambilan lokasi GPS.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setGpsMessage('Koordinat GPS berhasil diambil.');
        setGpsLoading(false);
      },
      (err) => {
        setGpsMessage(`Gagal mengambil GPS: ${err.message}`);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const uploadBukti = async () => {
    if (!canUpload || !raw) return;
    setActionError('');
    setFeedback('');

    if (selectedFiles.length === 0) {
      setActionError('Pilih minimal 1 file foto bukti (JPG, PNG, atau WEBP) terlebih dahulu.');
      return;
    }

    const formData = new FormData();
    for (const file of selectedFiles) {
      formData.append('foto', file);
    }
    if (keterangan.trim()) {
      formData.append('keterangan', keterangan.trim());
    }
    if (latitude.trim()) {
      formData.append('latitude', latitude.trim());
    }
    if (longitude.trim()) {
      formData.append('longitude', longitude.trim());
    }

    setUploading(true);
    try {
      const res = await apiRequest(`/pengiriman/${raw.id_pengiriman}/bukti`, {
        method: 'POST',
        body: formData,
      });
      setSelectedFiles([]);
      setKeterangan('');
      setFeedback(res.message || 'Foto bukti berhasil diunggah.');
      await fetchDetail();
    } catch (err) {
      setActionError(err.message || 'Gagal mengunggah foto bukti.');
    } finally {
      setUploading(false);
    }
  };

  const askDeliver = () => {
    if (!canDeliver || !raw) return;
    setActionError('');
    setFeedback('');

    dc.ask({
      step1Title: 'Konfirmasi Awal Tandai Terkirim',
      step1Desc: `Apakah Anda yakin seluruh bantuan untuk ${raw.nama_posko} sudah diserahkan dan foto bukti sudah sesuai?`,
      step2Title: 'Konfirmasi Akhir Tandai Terkirim',
      step2Desc: 'Status pengiriman akan berubah menjadi terkirim dan diteruskan ke Koordinator Posko untuk konfirmasi penerimaan.',
      summary: `Pengiriman #${raw.id_pengiriman} • Tujuan: ${raw.nama_posko} • ${buktiCount} foto bukti`,
      onConfirm: async () => {
        setDelivering(true);
        setActionError('');
        try {
          const res = await apiRequest(`/pengiriman/${raw.id_pengiriman}/terkirim`, {
            method: 'PATCH',
          });
          setRaw(res.data);
          setFeedback(res.message || `Pengiriman #${raw.id_pengiriman} berhasil ditandai terkirim.`);
        } catch (err) {
          setActionError(err.message || 'Gagal menandai pengiriman terkirim.');
        } finally {
          setDelivering(false);
        }
      },
    });
  };

  const d = raw
    ? {
        ...raw,
        berangkatLabel: raw.waktu_berangkat ? formatDateTime(raw.waktu_berangkat) : '—',
        tibaLabel: raw.waktu_tiba ? formatDateTime(raw.waktu_tiba) : '—',
        times: {
          direncanakan: formatShortTime(raw.tanggal_dibuat),
          dalam_perjalanan: raw.waktu_berangkat ? formatShortTime(raw.waktu_berangkat) : '',
          terkirim: raw.waktu_tiba ? formatShortTime(raw.waktu_tiba) : '',
          final: raw.konfirmasi?.waktu_konfirmasi ? formatShortTime(raw.konfirmasi.waktu_konfirmasi) : '',
        },
        bukti: (raw.bukti || []).map((b) => ({
          ...b,
          urlFoto: getAssetUrl(b.path_foto),
          waktuLabel: formatDateTime(b.waktu_upload),
          latlng:
            b.latitude !== null && b.longitude !== null
              ? `${b.latitude}, ${b.longitude}`
              : '—',
        })),
      }
    : null;

  const s = {
    id,
    loading,
    loadError,
    reload: fetchDetail,
    status,
    starting,
    uploading,
    delivering,
    selectedFiles,
    handleFileChange,
    uploadBukti,
    keterangan,
    setKeterangan,
    latitude,
    setLatitude,
    longitude,
    setLongitude,
    gpsLoading,
    gpsMessage,
    captureGps,
    canStart,
    canUpload,
    startJourney,
    askDeliver,
    alreadySent,
    canDeliver,
    buktiCount,
    dc,
    actionError,
    feedback,
    clearFeedback: () => setFeedback(''),
  };

  return <ResponsivePage desktop={<DetailTugasDesktop s={s} d={d} />} mobile={<DetailTugasMobile s={s} d={d} />} />;
}
