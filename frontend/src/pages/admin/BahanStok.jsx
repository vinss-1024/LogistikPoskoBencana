import { useCallback, useEffect, useMemo, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { apiRequest } from '../../services/api';
import BahanStokDesktop from './views/BahanStokDesktop';
import BahanStokMobile from './views/BahanStokMobile';

const STOK_RENDAH = 20;
const LOKASI_SUGGESTIONS = [
  'Gudang Utama',
  'Gudang Utama - Rak A1',
  'Gudang Utama - Rak A2',
  'Gudang Utama - Rak B1',
  'Gudang Utama - Rak C1',
  'Gudang Utama - Rak C2',
];

const normalize = (val) => String(val || '').trim().toLowerCase();

export default function BahanStok() {
  const [kategoriList, setKategoriList] = useState([]);
  const [bahanList, setBahanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [newKategori, setNewKategori] = useState('');
  const [katSaving, setKatSaving] = useState(false);
  const [katFeedback, setKatFeedback] = useState('');
  const [katError, setKatError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [idKategori, setIdKategori] = useState('');
  const [nama, setNama] = useState('');
  const [satuan, setSatuan] = useState('');
  const [stok, setStok] = useState('0');
  const [lokasi, setLokasi] = useState('Gudang Utama');
  const [keterangan, setKeterangan] = useState('');
  const [savingBahan, setSavingBahan] = useState(false);

  // Quick stock update (PATCH /api/stok/:id_bahan)
  const [quickStokItem, setQuickStokItem] = useState(null);
  const [quickJumlah, setQuickJumlah] = useState('');
  const [quickLokasi, setQuickLokasi] = useState('');
  const [quickError, setQuickError] = useState('');
  const [quickSaving, setQuickSaving] = useState(false);

  const [q, setQ] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [katRes, bahanRes] = await Promise.all([
        apiRequest('/kategori'),
        apiRequest('/bahan'),
      ]);
      const kats = katRes.data || [];
      setKategoriList(kats);
      setBahanList(bahanRes.data || []);
      setIdKategori((prev) => {
        if (prev && kats.some((k) => String(k.id_kategori) === String(prev))) return prev;
        return kats[0] ? String(kats[0].id_kategori) : '';
      });
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat data kategori dan bahan bantuan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setIdKategori(kategoriList[0] ? String(kategoriList[0].id_kategori) : '');
    setNama('');
    setSatuan('');
    setStok('0');
    setLokasi('Gudang Utama');
    setKeterangan('');
    setFormError('');
  }, [kategoriList]);

  const addKategori = async (e) => {
    if (e) e.preventDefault();
    setKatError('');
    setKatFeedback('');
    const clean = newKategori.trim();
    if (!clean) {
      setKatError('Nama kategori wajib diisi.');
      return;
    }

    setKatSaving(true);
    try {
      const res = await apiRequest('/kategori', {
        method: 'POST',
        body: { nama_kategori: clean },
      });
      setNewKategori('');
      setKatFeedback(res.message || `Kategori "${clean}" berhasil ditambahkan.`);
      await fetchAll();
    } catch (err) {
      setKatError(err.message || 'Gagal menambahkan kategori.');
    } finally {
      setKatSaving(false);
    }
  };

  const deleteKategori = async (kat) => {
    setKatError('');
    setKatFeedback('');
    setKatSaving(true);
    try {
      const res = await apiRequest(`/kategori/${kat.id_kategori}`, {
        method: 'DELETE',
      });
      setKatFeedback(res.message || `Kategori "${kat.nama_kategori}" berhasil dihapus.`);
      await fetchAll();
    } catch (err) {
      setKatError(err.message || 'Gagal menghapus kategori.');
    } finally {
      setKatSaving(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id_bahan);
    setIdKategori(String(item.id_kategori));
    setNama(item.nama_bahan || '');
    setSatuan(item.satuan || '');
    setStok(String(item.jumlah_tersedia ?? 0));
    setLokasi(item.lokasi_gudang || 'Gudang Utama');
    setKeterangan(item.keterangan || '');
    setFormError('');
    setFeedback('');
  };

  const handleSaveBahan = async (e) => {
    if (e) e.preventDefault();
    setFormError('');
    setFeedback('');

    const cleanNama = nama.trim();
    const cleanSatuan = satuan.trim();
    const cleanLokasi = lokasi.trim() || 'Gudang Utama';
    const cleanKet = keterangan.trim();

    if (!idKategori || !cleanNama || !cleanSatuan || stok === '') {
      setFormError('Kategori, Nama Bahan, Satuan, dan Stok wajib diisi.');
      return;
    }

    const stokNum = Number(stok);
    if (!Number.isFinite(stokNum) || !Number.isInteger(stokNum) || stokNum < 0) {
      setFormError('Jumlah stok harus berupa bilangan bulat dan tidak boleh negatif.');
      return;
    }

    setSavingBahan(true);
    try {
      const payload = {
        id_kategori: Number(idKategori),
        nama_bahan: cleanNama,
        satuan: cleanSatuan,
        keterangan: cleanKet || null,
        jumlah_tersedia: stokNum,
        lokasi_gudang: cleanLokasi,
      };

      if (editingId) {
        const res = await apiRequest(`/bahan/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
        resetForm();
        setFeedback(res.message || `Bahan "${cleanNama}" berhasil diperbarui.`);
      } else {
        const res = await apiRequest('/bahan', {
          method: 'POST',
          body: payload,
        });
        resetForm();
        setFeedback(res.message || `Bahan "${cleanNama}" berhasil ditambahkan.`);
      }
      await fetchAll();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data bahan bantuan.');
    } finally {
      setSavingBahan(false);
    }
  };

  const openQuickStok = (item) => {
    setQuickStokItem(item);
    setQuickJumlah(String(item.jumlah_tersedia ?? 0));
    setQuickLokasi(item.lokasi_gudang || 'Gudang Utama');
    setQuickError('');
  };

  const closeQuickStok = () => {
    setQuickStokItem(null);
    setQuickError('');
  };

  const saveQuickStok = async (e) => {
    if (e) e.preventDefault();
    if (!quickStokItem) return;
    setQuickError('');

    const num = Number(quickJumlah);
    if (quickJumlah === '' || !Number.isFinite(num) || !Number.isInteger(num) || num < 0) {
      setQuickError('Jumlah stok harus berupa bilangan bulat >= 0.');
      return;
    }
    if (!quickLokasi.trim()) {
      setQuickError('Lokasi gudang tidak boleh kosong.');
      return;
    }

    setQuickSaving(true);
    try {
      const res = await apiRequest(`/stok/${quickStokItem.id_bahan}`, {
        method: 'PATCH',
        body: {
          jumlah_tersedia: num,
          lokasi_gudang: quickLokasi.trim(),
        },
      });
      setFeedback(res.message || `Stok "${quickStokItem.nama_bahan}" berhasil diperbarui.`);
      setQuickStokItem(null);
      await fetchAll();
    } catch (err) {
      setQuickError(err.message || 'Gagal memperbarui stok gudang.');
    } finally {
      setQuickSaving(false);
    }
  };

  const rows = useMemo(() => {
    const query = normalize(q);
    return bahanList.filter(
      (b) =>
        !query ||
        normalize(b.nama_bahan).includes(query) ||
        normalize(b.nama_kategori).includes(query) ||
        normalize(b.lokasi_gudang).includes(query) ||
        normalize(b.keterangan).includes(query),
    );
  }, [bahanList, q]);

  const s = {
    loading,
    loadError,
    reload: fetchAll,
    kategoriList,
    newKategori,
    setNewKategori,
    katSaving,
    katFeedback,
    katError,
    addKategori,
    deleteKategori,
    lokasiOptions: LOKASI_SUGGESTIONS,
    stokRendah: STOK_RENDAH,
    editingId,
    idKategori,
    setIdKategori,
    nama,
    setNama,
    satuan,
    setSatuan,
    stok,
    setStok,
    lokasi,
    setLokasi,
    keterangan,
    setKeterangan,
    savingBahan,
    formError,
    feedback,
    clearFeedback: () => setFeedback(''),
    handleSaveBahan,
    startEdit,
    cancelEdit: resetForm,
    quickStokItem,
    quickJumlah,
    setQuickJumlah,
    quickLokasi,
    setQuickLokasi,
    quickError,
    quickSaving,
    openQuickStok,
    closeQuickStok,
    saveQuickStok,
    q,
    setQ,
    rows,
  };

  return <ResponsivePage desktop={<BahanStokDesktop s={s} />} mobile={<BahanStokMobile s={s} />} />;
}
