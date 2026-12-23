import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { apiRequest } from '../../services/api';
import BuatPengirimanDesktop from './views/BuatPengirimanDesktop';
import BuatPengirimanMobile from './views/BuatPengirimanMobile';

export default function BuatPengiriman() {
  const navigate = useNavigate();
  const location = useLocation();
  const dc = useDoubleConfirm();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [poskoList, setPoskoList] = useState([]);
  const [pengirimList, setPengirimList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [bahanList, setBahanList] = useState([]);
  const [permintaanList, setPermintaanList] = useState([]);

  const [idPosko, setIdPosko] = useState('');
  const [idPengirim, setIdPengirim] = useState('');
  const [idPermintaan, setIdPermintaan] = useState('');
  const [catatan, setCatatan] = useState('');
  const [items, setItems] = useState([]);
  const [nextId, setNextId] = useState(1);

  // Popup Tambah Bahan
  const [open, setOpen] = useState(false);
  const [kategori, setKategori] = useState('semua');
  const [mBahanId, setMBahanId] = useState('');
  const [mQty, setMQty] = useState('10');

  const applyPermintaanSelection = useCallback((permIdStr, permRows) => {
    setIdPermintaan(permIdStr);
    setSubmitError('');
    if (!permIdStr) return;

    const target = permRows.find((pp) => String(pp.id_permintaan) === String(permIdStr));
    if (!target) return;

    setIdPosko(String(target.id_posko));
    if (Array.isArray(target.items) && target.items.length > 0) {
      const mapped = target.items.map((it, idx) => ({
        id: idx + 1,
        id_bahan: String(it.id_bahan),
        qty: String(it.jumlah_diminta),
        touched: true,
      }));
      setItems(mapped);
      setNextId(mapped.length + 1);
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [poskoRes, pengirimRes, katRes, bahanRes, permRes] = await Promise.all([
        apiRequest('/posko?status=aktif'),
        apiRequest('/users?role=pengirim&status_aktif=true'),
        apiRequest('/kategori'),
        apiRequest('/bahan'),
        apiRequest('/permintaan?status=menunggu'),
      ]);

      const poskos = poskoRes.data || [];
      const pengirims = pengirimRes.data || [];
      const kats = katRes.data || [];
      const bahans = bahanRes.data || [];
      const perms = permRes.data || [];

      setPoskoList(poskos);
      setPengirimList(pengirims);
      setKategoriList(kats);
      setBahanList(bahans);
      setPermintaanList(perms);

      const presetPermId = location.state?.presetPermintaanId;
      const presetPoskoId = location.state?.presetPoskoId;

      if (presetPermId && perms.some((p) => String(p.id_permintaan) === String(presetPermId))) {
        applyPermintaanSelection(String(presetPermId), perms);
      } else if (presetPoskoId && poskos.some((p) => String(p.id_posko) === String(presetPoskoId))) {
        setIdPosko(String(presetPoskoId));
      } else if (poskos[0]) {
        setIdPosko(String(poskos[0].id_posko));
      }

      if (pengirims[0]) {
        setIdPengirim(String(pengirims[0].id_user));
      }
      if (bahans[0]) {
        setMBahanId(String(bahans[0].id_bahan));
      }
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat data untuk form pembuatan pengiriman.');
    } finally {
      setLoading(false);
    }
  }, [applyPermintaanSelection, location.state]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handlePoskoChange = (val) => {
    setIdPosko(val);
    setSubmitError('');
    // Jika posko diubah manual dan tidak cocok dengan permintaan terpilih, lepaskan tautan permintaan
    if (idPermintaan) {
      const linked = permintaanList.find((p) => String(p.id_permintaan) === String(idPermintaan));
      if (linked && String(linked.id_posko) !== String(val)) {
        setIdPermintaan('');
      }
    }
  };

  const handlePermintaanChange = (val) => {
    applyPermintaanSelection(val, permintaanList);
  };

  const findBahanById = useCallback(
    (idBahan) => bahanList.find((b) => String(b.id_bahan) === String(idBahan)),
    [bahanList],
  );

  const updateItem = (id, patch) => {
    setSubmitError('');
    setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch, touched: true } : it)));
  };

  const removeItem = (id) => {
    setSubmitError('');
    setItems((list) => list.filter((it) => it.id !== id));
  };

  const totalByBahan = useMemo(() => {
    const totals = {};
    for (const it of items) {
      const q = parseInt(it.qty || '0', 10);
      totals[it.id_bahan] = (totals[it.id_bahan] || 0) + (Number.isFinite(q) && q > 0 ? q : 0);
    }
    return totals;
  }, [items]);

  const firstBad = useMemo(
    () =>
      items.find((it) => {
        const b = findBahanById(it.id_bahan);
        if (!b) return true;
        const q = parseInt(it.qty || '0', 10);
        if (!Number.isFinite(q) || q <= 0) return true;
        return totalByBahan[it.id_bahan] > b.jumlah_tersedia;
      }),
    [items, totalByBahan, findBahanById],
  );

  const warningText = useMemo(() => {
    if (!firstBad) return '';
    const b = findBahanById(firstBad.id_bahan);
    if (!b) return 'Bahan bantuan tidak ditemukan di stok gudang.';
    const q = parseInt(firstBad.qty || '0', 10);
    if (!Number.isFinite(q) || q <= 0) {
      return `Jumlah ${b.nama_bahan} harus minimal 1. Hapus atau isi jumlah kirim dengan benar.`;
    }
    return `Jumlah ${b.nama_bahan} (${totalByBahan[firstBad.id_bahan]} ${b.satuan}) melebihi stok tersedia (${b.jumlah_tersedia} ${b.satuan}). Kurangi jumlah kirim agar stok tidak bernilai negatif.`;
  }, [firstBad, totalByBahan, findBahanById]);

  const selectedPosko = poskoList.find((p) => String(p.id_posko) === String(idPosko));
  const selectedPengirim = pengirimList.find((u) => String(u.id_user) === String(idPengirim));

  const isEmpty = items.length === 0;
  const canSubmit = !loading && !submitting && Boolean(idPosko) && Boolean(idPengirim) && !isEmpty && !firstBad;

  const submit = () => {
    if (!canSubmit) return;
    setSubmitError('');

    dc.ask({
      step1Title: 'Konfirmasi Awal Buat Pengiriman',
      step1Desc: 'Apakah Anda yakin ingin membuat pengiriman bantuan ini? Stok gudang akan langsung dikurangi.',
      step2Title: 'Konfirmasi Akhir Buat Pengiriman',
      step2Desc: 'Setelah dikonfirmasi, pengiriman berstatus direncanakan akan dibuat dan stok gudang langsung berkurang.',
      summary: `Tujuan: ${selectedPosko?.nama_posko || '—'} • Pengirim: ${selectedPengirim?.nama || '—'} • ${items.length} baris bahan${idPermintaan ? ` • Permintaan #REQ-${idPermintaan}` : ''}`,
      onConfirm: async () => {
        setSubmitting(true);
        setSubmitError('');
        try {
          // Gabungkan item jika admin menambahkan id_bahan yang sama lebih dari 1 baris
          const mergedMap = new Map();
          for (const it of items) {
            const bahanIdNum = Number(it.id_bahan);
            const qtyNum = parseInt(it.qty, 10);
            mergedMap.set(bahanIdNum, (mergedMap.get(bahanIdNum) || 0) + qtyNum);
          }

          const payloadItems = Array.from(mergedMap.entries()).map(([id_bahan, jumlah_dikirim]) => ({
            id_bahan,
            jumlah_dikirim,
          }));

          const res = await apiRequest('/pengiriman', {
            method: 'POST',
            body: {
              id_posko: Number(idPosko),
              id_pengirim: Number(idPengirim),
              id_permintaan: idPermintaan ? Number(idPermintaan) : null,
              catatan: catatan.trim() || null,
              items: payloadItems,
            },
          });

          const createdId = res.data?.id_pengiriman;
          navigate('/admin/pengiriman', {
            state: {
              feedback: `Pengiriman #${createdId} ke ${selectedPosko?.nama_posko || 'posko'} berhasil dibuat dan stok gudang telah dikurangi.`,
            },
          });
        } catch (err) {
          setSubmitError(err.message || 'Gagal membuat pengiriman.');
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  // State popup Tambah Bahan
  const options = bahanList.filter(
    (b) => kategori === 'semua' || String(b.id_kategori) === String(kategori),
  );
  const sel = options.find((b) => String(b.id_bahan) === String(mBahanId)) || options[0] || null;
  const qtyNum = parseInt(mQty || '0', 10);
  const alreadyUsed = sel ? totalByBahan[String(sel.id_bahan)] || 0 : 0;
  const available = sel ? Math.max(0, sel.jumlah_tersedia - alreadyUsed) : 0;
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
      const nextOpts = bahanList.filter(
        (b) => val === 'semua' || String(b.id_kategori) === String(val),
      );
      if (nextOpts.length > 0 && !nextOpts.some((b) => String(b.id_bahan) === String(mBahanId))) {
        setMBahanId(String(nextOpts[0].id_bahan));
      }
    },
    bahanId: sel ? String(sel.id_bahan) : '',
    setBahanId: setMBahanId,
    qty: mQty,
    setQty: setMQty,
    options,
    kategoriList,
    stokText: sel ? `${available} ${sel.satuan}` : '—',
    sisaText: sel ? `${Number.isFinite(qtyNum) ? sisa : available} ${sel.satuan}` : '—',
    lokasi: sel?.lokasi_gudang || '—',
    err: modalErr,
    errText: modalErrText,
    onClose: () => setOpen(false),
    onAdd: () => {
      if (modalErr || !sel) return;
      setItems((list) => [
        ...list,
        { id: nextId, id_bahan: String(sel.id_bahan), qty: String(qtyNum), touched: false },
      ]);
      setNextId((n) => n + 1);
      setOpen(false);
    },
  };

  const s = {
    loading,
    loadError,
    reload: fetchAll,
    submitting,
    submitError,
    idPosko,
    setIdPosko: handlePoskoChange,
    idPengirim,
    setIdPengirim,
    idPermintaan,
    setIdPermintaan: handlePermintaanChange,
    catatan,
    setCatatan,
    poskoNama: selectedPosko?.nama_posko || '—',
    pengirimNama: selectedPengirim?.nama || '—',
    poskoList,
    pengirimList,
    bahanList,
    permintaanList,
    totalByBahan,
    items,
    updateItem,
    removeItem,
    isEmpty,
    canSubmit,
    hasError: !!firstBad,
    warningText,
    submit,
    dc,
    modal,
    openModal: () => {
      setKategori('semua');
      const first = bahanList[0];
      if (first) {
        setMBahanId(String(first.id_bahan));
        const rem = Math.max(0, first.jumlah_tersedia - (totalByBahan[String(first.id_bahan)] || 0));
        setMQty(String(Math.min(10, Math.max(1, rem))));
      }
      setOpen(true);
    },
  };

  return <ResponsivePage desktop={<BuatPengirimanDesktop s={s} />} mobile={<BuatPengirimanMobile s={s} />} />;
}
