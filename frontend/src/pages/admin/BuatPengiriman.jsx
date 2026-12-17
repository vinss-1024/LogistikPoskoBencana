import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { deductStokGudang, getBahanList, getKategoriList } from '../../data/stok';
import { getPoskoList } from '../../data/posko';
import { getPenggunaList } from '../../data/pengguna';
import {
  appendLogAktivitas,
  getPengirimanList,
  nextPengirimanKode,
  nowWibLabel,
  savePengirimanList,
} from '../../data/pengiriman';
import BuatPengirimanDesktop from './views/BuatPengirimanDesktop';
import BuatPengirimanMobile from './views/BuatPengirimanMobile';

const PREFERRED_ORDER = ['Minyak Goreng', 'Beras', 'Air Mineral', 'Mi Instan'];

export default function BuatPengiriman() {
  const navigate = useNavigate();
  const dc = useDoubleConfirm();

  const bahanList = useMemo(() => {
    const all = getBahanList();
    const preferred = PREFERRED_ORDER.map((n) => all.find((b) => b.nama === n)).filter(Boolean);
    const rest = all.filter((b) => !PREFERRED_ORDER.includes(b.nama));
    return [...preferred, ...rest];
  }, []);

  const kategoriList = useMemo(() => getKategoriList(), []);

  const poskoList = useMemo(() => {
    const all = getPoskoList();
    const aktif = all.filter((p) => p.status !== 'tutup');
    return aktif.length > 0 ? aktif : all;
  }, []);

  const pengirimList = useMemo(() => {
    const defaults = ['Budi Santoso', 'Dedi Kurniawan'];
    const fromUsers = getPenggunaList()
      .filter((u) => u.peran === 'Pengirim' && u.status !== 'Nonaktif')
      .map((u) => u.nama);
    return Array.from(new Set([...defaults, ...fromUsers]));
  }, []);

  const [posko, setPosko] = useState(poskoList[0]?.nama || 'Posko Melati');
  const [pengirim, setPengirim] = useState(pengirimList[0] || 'Budi Santoso');
  const [items, setItems] = useState([]);
  const [nextId, setNextId] = useState(1);

  // Popup Tambah Bahan
  const [open, setOpen] = useState(false);
  const [kategori, setKategori] = useState('semua');
  const [mBahan, setMBahan] = useState(bahanList[0]?.nama || '');
  const [mQty, setMQty] = useState('20');

  const findBahanItem = (nama) => bahanList.find((b) => b.nama === nama);

  const updateItem = (id, patch) =>
    setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch, touched: true } : it)));

  const removeItem = (id) =>
    setItems((list) => list.filter((it) => it.id !== id));

  const totalByBahan = useMemo(() => {
    const totals = {};
    for (const it of items) {
      const q = parseInt(it.qty || '0', 10);
      totals[it.bahan] = (totals[it.bahan] || 0) + (Number.isFinite(q) && q > 0 ? q : 0);
    }
    return totals;
  }, [items]);

  // Validasi stok: stok gudang tidak boleh negatif, jumlah minimal 1.
  const firstBad = useMemo(
    () =>
      items.find((it) => {
        const b = findBahanItem(it.bahan);
        if (!b) return true;
        const q = parseInt(it.qty || '0', 10);
        if (!Number.isFinite(q) || q <= 0) return true;
        return totalByBahan[it.bahan] > b.stok;
      }),
    [items, totalByBahan, bahanList],
  );

  const warningText = useMemo(() => {
    if (!firstBad) return '';
    const b = findBahanItem(firstBad.bahan);
    if (!b) return `Bahan ${firstBad.bahan} tidak ditemukan di stok gudang.`;
    const q = parseInt(firstBad.qty || '0', 10);
    if (!Number.isFinite(q) || q <= 0) {
      return `Jumlah ${firstBad.bahan} harus minimal 1. Hapus atau isi jumlah kirim dengan benar.`;
    }
    return `Jumlah ${firstBad.bahan} (${totalByBahan[firstBad.bahan]} ${b.unit}) melebihi stok tersedia (${b.stok} ${b.unit}). Kurangi jumlah kirim agar stok tidak bernilai negatif.`;
  }, [firstBad, totalByBahan, bahanList]);

  const isEmpty = items.length === 0;
  const canSubmit = !isEmpty && !firstBad;

  const submit = () => {
    if (!canSubmit) return;
    dc.ask({
      step1Title: 'Konfirmasi Awal Buat Pengiriman',
      step1Desc: 'Apakah Anda yakin ingin membuat pengiriman bantuan ini? Stok gudang akan langsung dikurangi.',
      step2Title: 'Konfirmasi Akhir Buat Pengiriman',
      step2Desc: 'Setelah dikonfirmasi, pengiriman berstatus direncanakan akan dibuat dan stok gudang langsung berkurang.',
      summary: `Tujuan: ${posko} • Pengirim: ${pengirim} • Jumlah jenis bahan: ${items.length} bahan`,
      onConfirm: () => {
        const merged = {};
        for (const it of items) {
          const q = parseInt(it.qty, 10);
          merged[it.bahan] = (merged[it.bahan] || 0) + q;
        }
        const shipItems = Object.entries(merged).map(([nama, kirim]) => {
          const b = findBahanItem(nama);
          return { nama, unit: b?.unit || 'unit', kirim, terima: null };
        });

        deductStokGudang(shipItems);

        const existing = getPengirimanList();
        const kode = nextPengirimanKode(existing);
        const targetPosko = poskoList.find((p) => p.nama === posko);
        const kecamatan = targetPosko?.wilayah?.split(',').pop()?.trim() || 'Kec. Cianjur';
        const koordinator = targetPosko?.koordinator || 'Koordinator Posko';
        const now = nowWibLabel();

        const newShipment = {
          kode,
          posko,
          kecamatan,
          pengirim,
          koordinator,
          tanggal: now.date,
          status: 'direncanakan',
          dibuat: now.fullTime,
          berangkat: '',
          tiba: '',
          catatan: '',
          times: { direncanakan: now.shortTime },
          items: shipItems,
        };
        savePengirimanList([newShipment, ...existing]);
        appendLogAktivitas({
          id: `#${kode}`,
          pengguna: 'Rina Kusuma',
          aktivitas: 'BUAT_PENGIRIMAN',
          tone: 'success',
          tabel: 'pengiriman',
          keterangan: `Membuat pengiriman #${kode} ke ${posko} (stok dikurangi)`,
          waktu: now.fullTime,
        });

        navigate('/admin/pengiriman', {
          state: { feedback: `Pengiriman #${kode} ke ${posko} berhasil dibuat dan stok gudang telah diperbarui.` },
        });
      },
    });
  };

  // State popup
  const options = bahanList.filter((b) => kategori === 'semua' || b.kategori === kategori);
  const sel = options.find((b) => b.nama === mBahan) || options[0] || null;
  const qtyNum = parseInt(mQty || '0', 10);
  const alreadyUsed = sel ? totalByBahan[sel.nama] || 0 : 0;
  const available = sel ? Math.max(0, sel.stok - alreadyUsed) : 0;
  const sisa = sel ? available - (Number.isFinite(qtyNum) ? qtyNum : 0) : -1;
  const modalErr = !sel || !Number.isFinite(qtyNum) || qtyNum <= 0 || sisa < 0;
  const modalErrText = !sel
    ? 'Tidak ada bahan tersedia pada kategori ini.'
    : !Number.isFinite(qtyNum) || qtyNum <= 0
      ? 'Jumlah dikirim harus minimal 1.'
      : 'Jumlah melebihi stok tersedia. Stok gudang tidak boleh bernilai negatif.';

  const modal = {
    open,
    kategori,
    setKategori: (val) => {
      setKategori(val);
      const nextOpts = bahanList.filter((b) => val === 'semua' || b.kategori === val);
      if (nextOpts.length > 0 && !nextOpts.some((b) => b.nama === mBahan)) {
        setMBahan(nextOpts[0].nama);
      }
    },
    bahan: sel?.nama || '',
    setBahan: setMBahan,
    qty: mQty,
    setQty: setMQty,
    options,
    kategoriList,
    stokText: sel ? `${available} ${sel.unit}` : '—',
    sisaText: sel ? `${Number.isFinite(qtyNum) ? sisa : available} ${sel.unit}` : '—',
    lokasi: sel?.lokasi || '—',
    err: modalErr,
    errText: modalErrText,
    onClose: () => setOpen(false),
    onAdd: () => {
      if (modalErr || !sel) return;
      setItems((list) => [...list, { id: nextId, bahan: sel.nama, qty: String(qtyNum), touched: false }]);
      setNextId((n) => n + 1);
      setOpen(false);
    },
  };

  const s = {
    posko, setPosko, pengirim, setPengirim,
    poskoList, pengirimList, bahanList, totalByBahan,
    items, updateItem, removeItem, isEmpty, canSubmit,
    hasError: !!firstBad, warningText, submit, dc, modal,
    openModal: () => {
      setKategori('semua');
      const first = bahanList[0];
      if (first) {
        setMBahan(first.nama);
        const rem = Math.max(0, first.stok - (totalByBahan[first.nama] || 0));
        setMQty(String(Math.min(20, Math.max(1, rem))));
      }
      setOpen(true);
    },
  };

  return <ResponsivePage desktop={<BuatPengirimanDesktop s={s} />} mobile={<BuatPengirimanMobile s={s} />} />;
}
