import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { googleMapsPickerUrl, googleMapsUrl, parseGoogleMapsUrl } from '../../data/posko';
import { apiRequest } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import DetailPoskoDesktop from './views/DetailPoskoDesktop';
import DetailPoskoMobile from './views/DetailPoskoMobile';

export default function DetailPosko() {
  const { id } = useParams();
  const isNew = id === 'baru';
  const navigate = useNavigate();
  const dc = useDoubleConfirm();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [koordinatorList, setKoordinatorList] = useState([]);

  const [nama, setNama] = useState('');
  const [alamat, setAlamat] = useState('');
  const [wilayah, setWilayah] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [jiwa, setJiwa] = useState('0');
  const [status, setStatus] = useState('aktif');
  const [originalStatus, setOriginalStatus] = useState('aktif');
  const [idKoordinator, setIdKoordinator] = useState('');
  const [dibuat, setDibuat] = useState('Baru dibuat');

  const [coordMode, setCoordMode] = useState('picker');
  const [mapsLink, setMapsLink] = useState('');
  const [coordError, setCoordError] = useState('');
  const [coordSuccess, setCoordSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const koorRes = await apiRequest('/users?role=koordinator&status_aktif=true');
      const activeKoordinators = koorRes.data || [];

      if (isNew) {
        setKoordinatorList(activeKoordinators);
        setNama('');
        setAlamat('');
        setWilayah('');
        setLat('');
        setLng('');
        setJiwa('0');
        setStatus('aktif');
        setOriginalStatus('aktif');
        setIdKoordinator(activeKoordinators[0] ? String(activeKoordinators[0].id_user) : '');
        setDibuat('Baru dibuat');
        setMapsLink('');
      } else {
        const poskoRes = await apiRequest(`/posko/${id}`);
        const p = poskoRes.data;

        // Pastikan koordinator saat ini tetap muncul di dropdown meskipun sedang nonaktif
        const mergedKoordinators = [...activeKoordinators];
        if (p.id_koordinator && !mergedKoordinators.some((k) => k.id_user === p.id_koordinator)) {
          mergedKoordinators.unshift({
            id_user: p.id_koordinator,
            nama: p.nama_koordinator,
            no_hp: p.no_hp_koordinator,
          });
        }
        setKoordinatorList(mergedKoordinators);
        setNama(p.nama_posko || '');
        setAlamat(p.alamat || '');
        setWilayah(p.desa_kecamatan || '');
        setLat(p.latitude !== null && p.latitude !== undefined ? String(p.latitude) : '');
        setLng(p.longitude !== null && p.longitude !== undefined ? String(p.longitude) : '');
        setJiwa(String(p.jumlah_pengungsi ?? 0));
        setStatus(p.status_posko || 'aktif');
        setOriginalStatus(p.status_posko || 'aktif');
        setIdKoordinator(String(p.id_koordinator || ''));
        setDibuat(formatDateTime(p.created_at));
        setMapsLink(
          p.latitude !== null && p.longitude !== null ? googleMapsUrl(p.latitude, p.longitude) : '',
        );
      }
      setCoordError('');
      setCoordSuccess('');
      setFormError('');
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat data posko.');
    } finally {
      setLoading(false);
    }
  }, [id, isNew]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const applyMapsLink = (urlText) => {
    setMapsLink(urlText);
    setCoordSuccess('');
    if (!urlText.trim()) {
      setCoordError('');
      return;
    }
    const res = parseGoogleMapsUrl(urlText);
    if (res.ok) {
      setLat(res.lat);
      setLng(res.lng);
      setCoordError('');
      setCoordSuccess(`Koordinat berhasil diambil: ${res.lat}, ${res.lng}`);
      setFormError('');
    } else {
      setCoordError(res.error);
    }
  };

  const handleExtractClick = () => {
    const res = parseGoogleMapsUrl(mapsLink);
    if (res.ok) {
      setLat(res.lat);
      setLng(res.lng);
      setCoordError('');
      setCoordSuccess(`Koordinat berhasil diambil: ${res.lat}, ${res.lng}`);
      setFormError('');
    } else {
      setCoordSuccess('');
      setCoordError(res.error);
    }
  };

  const selectedKoordinator = koordinatorList.find((k) => String(k.id_user) === String(idKoordinator));
  const selectedKoordinatorNama = selectedKoordinator?.nama || '—';

  const save = () => {
    setFeedback('');
    setFormError('');

    if (!nama.trim() || !alamat.trim() || !wilayah.trim()) {
      setFormError('Nama posko, alamat lengkap, dan desa/kecamatan wajib diisi.');
      return;
    }
    if (coordError) {
      setFormError('Link Google Maps masih tidak valid. Periksa kembali link lokasi posko.');
      return;
    }
    const jiwaNum = parseInt(jiwa, 10);
    if (jiwa === '' || !Number.isFinite(jiwaNum) || jiwaNum < 0) {
      setFormError('Jumlah pengungsi wajib diisi dan tidak boleh bernilai negatif.');
      return;
    }
    if (!idKoordinator) {
      setFormError('Pilih koordinator posko aktif terlebih dahulu.');
      return;
    }

    const cleanNama = nama.trim();
    const cleanAlamat = alamat.trim();
    const cleanWilayah = wilayah.trim();

    dc.ask({
      step1Title: isNew ? 'Konfirmasi Awal Tambah Posko' : 'Konfirmasi Awal Perubahan Posko',
      step1Desc: isNew
        ? 'Apakah Anda yakin ingin menambahkan posko pengungsian baru ini?'
        : 'Apakah Anda yakin ingin menyimpan pembaruan data posko ini?',
      step2Title: isNew ? 'Konfirmasi Akhir Tambah Posko' : 'Konfirmasi Akhir Simpan Perubahan',
      step2Desc: 'Pastikan data posko, koordinat Google Maps, dan koordinator sudah benar sebelum disimpan.',
      summary: `Target: ${cleanNama} • Pengungsi: ${jiwaNum} jiwa • Koordinator: ${selectedKoordinatorNama}`,
      risk: 'primary',
      onConfirm: async () => {
        setSaving(true);
        setFormError('');
        setFeedback('');
        try {
          const payload = {
            nama_posko: cleanNama,
            alamat: cleanAlamat,
            desa_kecamatan: cleanWilayah,
            latitude: lat !== '' ? Number(lat) : null,
            longitude: lng !== '' ? Number(lng) : null,
            jumlah_pengungsi: jiwaNum,
            id_koordinator: Number(idKoordinator),
          };

          if (isNew) {
            await apiRequest('/posko', { method: 'POST', body: payload });
            navigate('/admin/posko', { state: { feedback: `${cleanNama} berhasil ditambahkan.` } });
          } else {
            await apiRequest(`/posko/${id}`, { method: 'PUT', body: payload });
            if (status !== originalStatus) {
              await apiRequest(`/posko/${id}/status`, {
                method: 'PATCH',
                body: { status_posko: status },
              });
              setOriginalStatus(status);
            }
            setFeedback(`Perubahan data ${cleanNama} berhasil disimpan.`);
          }
        } catch (err) {
          setFormError(err.message || 'Gagal menyimpan data posko.');
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const toggleStatus = () => {
    if (isNew) return;
    const nextStatus = originalStatus === 'aktif' ? 'ditutup' : 'aktif';
    const isClosing = nextStatus === 'ditutup';

    dc.ask({
      step1Title: isClosing ? 'Konfirmasi Awal Tutup Posko' : 'Konfirmasi Awal Aktifkan Posko',
      step1Desc: isClosing
        ? `Apakah Anda yakin ingin menutup "${nama}"?`
        : `Apakah Anda yakin ingin mengaktifkan kembali "${nama}"?`,
      step2Title: isClosing ? 'Konfirmasi Akhir Tutup Posko' : 'Konfirmasi Akhir Aktifkan Posko',
      step2Desc: isClosing
        ? 'Posko berstatus "ditutup" tidak akan menerima pengiriman baru, tetapi riwayat pengiriman tetap tersimpan aman.'
        : 'Pastikan koordinator posko ini belum memegang posko aktif lainnya.',
      summary: `Target: ${nama} (${wilayah}) • Status baru: ${nextStatus}`,
      risk: isClosing ? 'error' : 'primary',
      confirmLabel: isClosing ? 'Ya, Tutup Posko' : 'Ya, Aktifkan Posko',
      onConfirm: async () => {
        setSaving(true);
        setFormError('');
        setFeedback('');
        try {
          const res = await apiRequest(`/posko/${id}/status`, {
            method: 'PATCH',
            body: { status_posko: nextStatus },
          });
          setStatus(res.data.status_posko);
          setOriginalStatus(res.data.status_posko);
          setFeedback(res.message || `Status posko diubah menjadi '${nextStatus}'.`);
        } catch (err) {
          setFormError(err.message || 'Gagal mengubah status posko.');
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const s = {
    isNew,
    loading,
    saving,
    loadError,
    reload: loadData,
    nama,
    setNama,
    alamat,
    setAlamat,
    wilayah,
    setWilayah,
    lat,
    lng,
    jiwa,
    setJiwa,
    status,
    setStatus,
    originalStatus,
    idKoordinator,
    setIdKoordinator,
    koordinatorNama: selectedKoordinatorNama,
    koordinatorList,
    dibuat,
    coordMode,
    setCoordMode,
    mapsLink,
    applyMapsLink,
    handleExtractClick,
    coordError,
    coordSuccess,
    mapsUrl: googleMapsUrl(lat, lng),
    pickerUrl: googleMapsPickerUrl(lat, lng),
    formError,
    feedback,
    save,
    toggleStatus,
    dc,
  };

  return <ResponsivePage desktop={<DetailPoskoDesktop s={s} />} mobile={<DetailPoskoMobile s={s} />} />;
}
