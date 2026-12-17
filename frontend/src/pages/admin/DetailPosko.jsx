import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import {
  findPosko,
  getPoskoList,
  googleMapsPickerUrl,
  googleMapsUrl,
  parseGoogleMapsUrl,
  savePoskoList,
  slugifyPosko,
} from '../../data/posko';
import { getPenggunaList } from '../../data/pengguna';
import { appendLogAktivitas, nowWibLabel } from '../../data/pengiriman';
import DetailPoskoDesktop from './views/DetailPoskoDesktop';
import DetailPoskoMobile from './views/DetailPoskoMobile';

export default function DetailPosko() {
  const { slug } = useParams();
  const isNew = slug === 'baru';
  const posko = useMemo(() => (isNew ? null : findPosko(slug)), [isNew, slug]);
  const navigate = useNavigate();
  const dc = useDoubleConfirm();

  const koordinatorList = useMemo(() => {
    const defaults = [
      { nama: 'Siti Aminah', hp: '0812-3456-7890' },
      { nama: 'Agus Pratama', hp: '0813-9876-5432' },
      { nama: 'Hendra Wijaya', hp: '0815-1122-3344' },
    ];
    const fromUsers = getPenggunaList()
      .filter((u) => u.peran === 'Koordinator Posko' && u.status !== 'Nonaktif')
      .map((u) => ({ nama: u.nama, hp: u.hp }));
    const merged = [...defaults];
    for (const u of fromUsers) {
      if (!merged.some((d) => d.nama === u.nama)) merged.push(u);
    }
    return merged;
  }, []);

  const [nama, setNama] = useState(posko?.nama ?? '');
  const [alamat, setAlamat] = useState(posko?.alamat ?? '');
  const [wilayah, setWilayah] = useState(posko?.wilayah ?? '');
  const [lat, setLat] = useState(posko?.lat ?? '');
  const [lng, setLng] = useState(posko?.lng ?? '');
  const [jiwa, setJiwa] = useState(posko ? String(posko.pengungsi) : '');
  const [status, setStatus] = useState(posko?.status ?? 'aktif');
  const [koordinator, setKoordinator] = useState(posko?.koordinator ?? koordinatorList[0]?.nama ?? 'Siti Aminah');

  const [coordMode, setCoordMode] = useState('picker'); // 'picker' | 'paste'
  const [mapsLink, setMapsLink] = useState(posko?.lat && posko?.lng ? googleMapsUrl(posko.lat, posko.lng) : '');
  const [coordError, setCoordError] = useState('');
  const [coordSuccess, setCoordSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (isNew) {
      setNama('');
      setAlamat('');
      setWilayah('');
      setLat('');
      setLng('');
      setJiwa('');
      setStatus('aktif');
      setKoordinator(koordinatorList[0]?.nama ?? 'Siti Aminah');
      setMapsLink('');
      setCoordError('');
      setCoordSuccess('');
      setFormError('');
      setFeedback('');
    } else if (posko) {
      setNama(posko.nama ?? '');
      setAlamat(posko.alamat ?? '');
      setWilayah(posko.wilayah ?? '');
      setLat(posko.lat ?? '');
      setLng(posko.lng ?? '');
      setJiwa(String(posko.pengungsi ?? ''));
      setStatus(posko.status ?? 'aktif');
      setKoordinator(posko.koordinator ?? 'Siti Aminah');
      setMapsLink(posko.lat && posko.lng ? googleMapsUrl(posko.lat, posko.lng) : '');
      setCoordError('');
      setCoordSuccess('');
      setFormError('');
      setFeedback('');
    }
  }, [isNew, posko, koordinatorList]);

  if (!isNew && !posko) return <Navigate to="/admin/posko" replace />;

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

  const save = () => {
    setFeedback('');
    setFormError('');

    if (!nama.trim() || !alamat.trim() || !wilayah.trim()) {
      setFormError('Nama posko, alamat lengkap, dan desa/kecamatan wajib diisi.');
      return;
    }
    if (!lat || !lng) {
      setFormError('Koordinat lokasi Google Maps wajib dipilih atau ditempel sebelum menyimpan.');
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

    const cleanNama = nama.trim();
    const cleanAlamat = alamat.trim();
    const cleanWilayah = wilayah.trim();

    dc.ask({
      step1Title: isNew ? 'Konfirmasi Awal Tambah Posko' : 'Konfirmasi Awal Perubahan Posko',
      step1Desc: isNew
        ? 'Apakah Anda yakin ingin menambahkan posko pengungsian baru ini?'
        : 'Apakah Anda yakin ingin menyimpan pembaruan data posko ini?',
      step2Title: isNew ? 'Konfirmasi Akhir Tambah Posko' : 'Konfirmasi Akhir Simpan Perubahan',
      step2Desc: 'Pastikan data posko, koordinat Google Maps, dan jumlah pengungsi sudah benar sebelum disimpan.',
      summary: `Target: ${cleanNama} • Koordinat: ${lat}, ${lng} • Pengungsi: ${jiwaNum} jiwa • Koordinator: ${koordinator}`,
      risk: 'primary',
      onConfirm: () => {
        const list = getPoskoList();
        const now = nowWibLabel();
        if (isNew) {
          const newSlug = slugifyPosko(cleanNama, list);
          const created = {
            slug: newSlug,
            nama: cleanNama,
            alamat: cleanAlamat,
            wilayah: cleanWilayah,
            lat,
            lng,
            pengungsi: jiwaNum,
            status,
            koordinator,
            dibuat: now.fullTime,
          };
          savePoskoList([...list, created]);
          appendLogAktivitas({
            id: `#${newSlug}`,
            pengguna: 'Rina Kusuma',
            aktivitas: 'TAMBAH_POSKO',
            tone: 'success',
            tabel: 'posko',
            keterangan: `Menambahkan ${cleanNama} (${lat}, ${lng})`,
            waktu: now.fullTime,
          });
          navigate('/admin/posko', { state: { feedback: `${cleanNama} berhasil ditambahkan.` } });
        } else {
          const updated = list.map((p) =>
            p.slug === slug
              ? {
                  ...p,
                  nama: cleanNama,
                  alamat: cleanAlamat,
                  wilayah: cleanWilayah,
                  lat,
                  lng,
                  pengungsi: jiwaNum,
                  status,
                  koordinator,
                }
              : p,
          );
          savePoskoList(updated);
          appendLogAktivitas({
            id: `#${slug}`,
            pengguna: 'Rina Kusuma',
            aktivitas: 'UPDATE_POSKO',
            tone: 'info',
            tabel: 'posko',
            keterangan: `Memperbarui data ${cleanNama} (${lat}, ${lng})`,
            waktu: now.fullTime,
          });
          setFeedback(`Perubahan data ${cleanNama} berhasil disimpan.`);
        }
      },
    });
  };

  const remove = () => {
    if (isNew) return;
    dc.ask({
      step1Title: 'Konfirmasi Awal Hapus Posko',
      step1Desc: 'Apakah Anda yakin ingin menghapus data posko ini dari sistem?',
      step2Title: 'Konfirmasi Akhir Hapus Posko',
      step2Desc: 'Tindakan ini bersifat permanen dan data posko tidak dapat dikembalikan setelah dihapus.',
      summary: `Target penghapusan: ${nama || posko.nama} (${wilayah || posko.wilayah})`,
      risk: 'error',
      onConfirm: () => {
        const list = getPoskoList().filter((p) => p.slug !== slug);
        savePoskoList(list);
        const now = nowWibLabel();
        appendLogAktivitas({
          id: `#${slug}`,
          pengguna: 'Rina Kusuma',
          aktivitas: 'HAPUS_POSKO',
          tone: 'error',
          tabel: 'posko',
          keterangan: `Menghapus ${nama || posko.nama}`,
          waktu: now.fullTime,
        });
        navigate('/admin/posko', { state: { feedback: `${nama || posko.nama} berhasil dihapus.` } });
      },
    });
  };

  const s = {
    isNew,
    nama, setNama,
    alamat, setAlamat,
    wilayah, setWilayah,
    lat, lng,
    jiwa, setJiwa,
    status, setStatus,
    koordinator, setKoordinator,
    koordinatorList,
    dibuat: posko?.dibuat || 'Baru dibuat',
    coordMode, setCoordMode,
    mapsLink, applyMapsLink, handleExtractClick,
    coordError, coordSuccess,
    mapsUrl: googleMapsUrl(lat, lng),
    pickerUrl: googleMapsPickerUrl(lat, lng),
    formError, feedback, save, remove, dc,
  };

  return <ResponsivePage desktop={<DetailPoskoDesktop s={s} />} mobile={<DetailPoskoMobile s={s} />} />;
}
