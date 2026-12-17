import { useMemo, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import {
  LOKASI_RAK,
  STOK_RENDAH,
  getBahanList,
  getKategoriList,
  nextBahanKode,
  saveBahanList,
  saveKategoriList,
} from '../../data/stok';
import { appendLogAktivitas, nowWibLabel } from '../../data/pengiriman';
import BahanStokDesktop from './views/BahanStokDesktop';
import BahanStokMobile from './views/BahanStokMobile';

const normalize = (val) => String(val || '').trim().toLowerCase();

export default function BahanStok() {
  const [kategoriList, setKategoriList] = useState(() => getKategoriList());
  const [bahanList, setBahanList] = useState(() => getBahanList());

  const [newKategori, setNewKategori] = useState('');
  const [katFeedback, setKatFeedback] = useState('');
  const [katError, setKatError] = useState('');

  const [editingKode, setEditingKode] = useState(null);
  const [kategori, setKategori] = useState(() => getKategoriList()[0] || 'Sembako');
  const [nama, setNama] = useState('');
  const [unit, setUnit] = useState('');
  const [stok, setStok] = useState('0');
  const [lokasi, setLokasi] = useState(LOKASI_RAK[0]);
  const [keterangan, setKeterangan] = useState('');

  const [q, setQ] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const resetForm = () => {
    setEditingKode(null);
    setKategori(kategoriList[0] || 'Sembako');
    setNama('');
    setUnit('');
    setStok('0');
    setLokasi(LOKASI_RAK[0]);
    setKeterangan('');
    setFormError('');
  };

  const addKategori = (e) => {
    if (e) e.preventDefault();
    setKatError('');
    setKatFeedback('');
    const clean = newKategori.trim();
    if (!clean) {
      setKatError('Nama kategori wajib diisi.');
      return;
    }
    if (kategoriList.some((k) => normalize(k) === normalize(clean))) {
      setKatError(`Kategori "${clean}" sudah tersedia.`);
      return;
    }
    const updated = [...kategoriList, clean];
    setKategoriList(updated);
    saveKategoriList(updated);
    setNewKategori('');
    setKatFeedback(`Kategori "${clean}" berhasil ditambahkan.`);
  };

  const startEdit = (item) => {
    setEditingKode(item.kode);
    setKategori(item.kategori);
    setNama(item.nama);
    setUnit(item.unit);
    setStok(String(item.stok));
    setLokasi(LOKASI_RAK.includes(item.lokasi) ? item.lokasi : LOKASI_RAK[0]);
    setKeterangan(item.keterangan || '');
    setFormError('');
    setFeedback('');
  };

  const handleSaveBahan = (e) => {
    if (e) e.preventDefault();
    setFormError('');
    setFeedback('');

    const cleanNama = nama.trim();
    const cleanUnit = unit.trim();
    const cleanKet = keterangan.trim();

    if (!kategori || !cleanNama || !cleanUnit || stok === '' || !lokasi) {
      setFormError('Semua field wajib diisi (Kategori, Nama Bahan, Satuan, Stok, dan Lokasi Gudang).');
      return;
    }

    if (!LOKASI_RAK.includes(lokasi)) {
      setFormError('Pilih lokasi rak gudang yang tersedia.');
      return;
    }

    const stokNum = Number(stok);
    if (!Number.isFinite(stokNum) || !Number.isInteger(stokNum) || stokNum < 0) {
      setFormError('Jumlah stok harus berupa bilangan bulat dan tidak boleh negatif.');
      return;
    }

    const isDup = bahanList.some(
      (b) => b.kode !== editingKode && normalize(b.nama) === normalize(cleanNama),
    );
    if (isDup) {
      setFormError(`Bahan "${cleanNama}" sudah tersedia di gudang. Nama bahan tidak boleh duplikat.`);
      return;
    }

    const now = nowWibLabel();

    if (editingKode) {
      const updated = bahanList.map((b) =>
        b.kode === editingKode
          ? {
              ...b,
              kategori,
              nama: cleanNama,
              unit: cleanUnit,
              stok: stokNum,
              lokasi,
              keterangan: cleanKet,
            }
          : b,
      );
      setBahanList(updated);
      saveBahanList(updated);
      appendLogAktivitas({
        id: `#${editingKode}`,
        pengguna: 'Rina Kusuma',
        aktivitas: 'UPDATE_STOK',
        tone: 'warning',
        tabel: 'stok_gudang',
        keterangan: `Memperbarui stok ${cleanNama} menjadi ${stokNum} ${cleanUnit} di ${lokasi}`,
        waktu: now.fullTime,
      });
      resetForm();
      setFeedback(`Stok bahan "${cleanNama}" berhasil diperbarui.`);
      return;
    }

    const newKode = nextBahanKode(bahanList);
    const created = {
      kode: newKode,
      nama: cleanNama,
      kategori,
      stok: stokNum,
      unit: cleanUnit,
      lokasi,
      keterangan: cleanKet,
    };
    const updated = [...bahanList, created];
    setBahanList(updated);
    saveBahanList(updated);
    appendLogAktivitas({
      id: `#${newKode}`,
      pengguna: 'Rina Kusuma',
      aktivitas: 'TAMBAH_BAHAN',
      tone: 'success',
      tabel: 'stok_gudang',
      keterangan: `Menambahkan bahan ${cleanNama} (${stokNum} ${cleanUnit}) di ${lokasi}`,
      waktu: now.fullTime,
    });
    resetForm();
    setFeedback(`Bahan "${cleanNama}" berhasil ditambahkan ke daftar gudang.`);
  };

  const rows = useMemo(() => {
    const query = normalize(q);
    return bahanList.filter(
      (b) =>
        !query ||
        normalize(b.nama).includes(query) ||
        normalize(b.kategori).includes(query) ||
        normalize(b.lokasi).includes(query) ||
        normalize(b.keterangan).includes(query),
    );
  }, [bahanList, q]);

  const s = {
    kategoriList,
    newKategori, setNewKategori,
    katFeedback, katError,
    addKategori,
    lokasiOptions: LOKASI_RAK,
    stokRendah: STOK_RENDAH,
    editingKode,
    kategori, setKategori,
    nama, setNama,
    unit, setUnit,
    stok, setStok,
    lokasi, setLokasi,
    keterangan, setKeterangan,
    formError,
    feedback,
    clearFeedback: () => setFeedback(''),
    handleSaveBahan,
    startEdit,
    cancelEdit: resetForm,
    q, setQ,
    rows,
  };

  return <ResponsivePage desktop={<BahanStokDesktop s={s} />} mobile={<BahanStokMobile s={s} />} />;
}
