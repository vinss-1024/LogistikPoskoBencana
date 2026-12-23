import { useCallback, useEffect, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, getAssetUrl } from '../../services/api';
import { formatDate, formatDateTime, formatShortTime } from '../../utils/format';
import KoordinatorDesktop from './views/KoordinatorDesktop';
import KoordinatorMobile from './views/KoordinatorMobile';

function initConfirmMaps(detail) {
  const recvMap = {};
  const noteMap = {};
  if (!detail) return { recvMap, noteMap };

  const konfMap = new Map();
  if (detail.konfirmasi?.items) {
    for (const dk of detail.konfirmasi.items) {
      konfMap.set(dk.id_detail_pengiriman, dk);
    }
  }

  for (const it of detail.items || []) {
    const dk = konfMap.get(it.id_detail_pengiriman);
    if (dk) {
      recvMap[it.id_detail_pengiriman] = String(dk.jumlah_diterima);
      noteMap[it.id_detail_pengiriman] = dk.catatan_selisih || '';
    } else {
      recvMap[it.id_detail_pengiriman] = String(it.jumlah_dikirim);
      noteMap[it.id_detail_pengiriman] = '';
    }
  }
  return { recvMap, noteMap };
}

export default function Koordinator() {
  const dc = useDoubleConfirm();
  const { user } = useAuth();

  const [tab, setTab] = useState('pengiriman');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [shipments, setShipments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [currentDetail, setCurrentDetail] = useState(null);

  // State konfirmasi penerimaan
  const [recv, setRecvAll] = useState({});
  const [notes, setNotes] = useState({});
  const [catatanKonfirmasi, setCatatanKonfirmasi] = useState('');
  const [confirmSubmitting, setConfirmSubmitting] = useState(false);
  const [confirmError, setConfirmError] = useState('');

  // State tab Ajukan Kebutuhan Posko
  const [bahanList, setBahanList] = useState([]);
  const [requests, setRequests] = useState([]);
  const [reqItems, setReqItems] = useState([{ rowId: 1, id_bahan: '', jumlah_diminta: '' }]);
  const [nextReqRowId, setNextReqRowId] = useState(2);
  const [reqNote, setReqNote] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqError, setReqError] = useState('');

  const [feedback, setFeedback] = useState('');

  const fetchShipmentDetail = useCallback(async (idPengiriman) => {
    if (!idPengiriman) {
      setCurrentDetail(null);
      return;
    }
    setDetailLoading(true);
    setConfirmError('');
    try {
      const res = await apiRequest(`/pengiriman/${idPengiriman}`);
      const detail = res.data;
      setCurrentDetail(detail);
      const { recvMap, noteMap } = initConfirmMaps(detail);
      setRecvAll(recvMap);
      setNotes(noteMap);
      setCatatanKonfirmasi(detail?.konfirmasi?.catatan || '');
    } catch (err) {
      setConfirmError(err.message || 'Gagal memuat detail pengiriman.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const fetchAll = useCallback(async (keepSelectedId = null) => {
    setLoading(true);
    setLoadError('');
    try {
      const [kirimRes, bahanRes, permRes] = await Promise.all([
        apiRequest('/pengiriman'),
        apiRequest('/bahan'),
        apiRequest('/permintaan'),
      ]);

      const kirimRows = (kirimRes.data || []).map((p) => ({
        ...p,
        tanggalLabel: formatDate(p.tanggal_dibuat),
      }));
      const bahans = bahanRes.data || [];
      const permRows = (permRes.data || []).map((pp) => ({
        ...pp,
        tanggalLabel: formatDate(pp.tanggal_permintaan),
      }));

      setShipments(kirimRows);
      setBahanList(bahans);
      setRequests(permRows);

      // Isi default pilihan bahan pertama di form pengajuan kebutuhan jika masih kosong
      if (bahans.length > 0) {
        setReqItems((prev) =>
          prev.map((row) => (row.id_bahan ? row : { ...row, id_bahan: String(bahans[0].id_bahan) })),
        );
      }

      let nextSel = keepSelectedId;
      if (!nextSel || !kirimRows.some((p) => p.id_pengiriman === nextSel)) {
        const waitingConfirm = kirimRows.find((p) => p.status === 'terkirim');
        nextSel = waitingConfirm?.id_pengiriman || kirimRows[0]?.id_pengiriman || null;
      }

      setSelectedId(nextSel);
      if (nextSel) {
        await fetchShipmentDetail(nextSel);
      } else {
        setCurrentDetail(null);
      }
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat data posko.');
    } finally {
      setLoading(false);
    }
  }, [fetchShipmentDetail]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const selectShipment = (idPengiriman) => {
    if (idPengiriman === selectedId) return;
    setSelectedId(idPengiriman);
    setFeedback('');
    setConfirmError('');
    fetchShipmentDetail(idPengiriman);
  };

  const status = currentDetail?.status || '';
  const canConfirm = status === 'terkirim' && !confirmSubmitting;
  const finished = status !== 'terkirim';
  const waitingDelivery = status === 'direncanakan' || status === 'dalam_perjalanan';

  // Hitung selisih diterima vs dikirim untuk setiap item pengiriman
  const rows = (currentDetail?.items || []).map((it) => {
    const key = it.id_detail_pengiriman;
    const rawVal = recv[key] ?? '';
    const parsed = rawVal === '' ? NaN : Number(rawVal);
    const validInt = Number.isInteger(parsed) && parsed >= 0 && parsed <= it.jumlah_dikirim;
    const isShort = validInt && parsed < it.jumlah_dikirim;
    const diff = validInt ? parsed - it.jumlah_dikirim : 0;

    return {
      id_detail_pengiriman: key,
      nama_bahan: it.nama_bahan,
      satuan: it.satuan,
      jumlah_dikirim: it.jumlah_dikirim,
      recv: rawVal,
      note: notes[key] ?? '',
      validInt,
      isShort,
      bad: !validInt || isShort,
      diffText: !validInt
        ? `Harus 0–${it.jumlah_dikirim}`
        : diff === 0
          ? '0 (Sesuai)'
          : `${diff} ${it.satuan}`,
    };
  });

  const hasDiff = rows.some((r) => r.isShort);

  const askConfirm = () => {
    if (!currentDetail || !canConfirm) return;
    setConfirmError('');
    setFeedback('');

    const invalidRow = rows.find((r) => !r.validInt);
    if (invalidRow) {
      setConfirmError(
        `Jumlah diterima untuk "${invalidRow.nama_bahan}" harus bilangan bulat antara 0 sampai ${invalidRow.jumlah_dikirim} ${invalidRow.satuan}.`,
      );
      return;
    }

    const missingNote = rows.find((r) => r.isShort && !String(r.note || '').trim());
    if (missingNote) {
      setConfirmError(
        `Catatan selisih wajib diisi untuk "${missingNote.nama_bahan}" karena jumlah diterima kurang dari jumlah dikirim.`,
      );
      return;
    }

    const targetStatus = hasDiff ? 'ada_selisih' : 'dikonfirmasi';
    dc.ask({
      step1Title: 'Konfirmasi Awal Penerimaan Bantuan',
      step1Desc: `Apakah Anda yakin jumlah penerimaan untuk pengiriman #${currentDetail.id_pengiriman} sudah sesuai kondisi lapangan?`,
      step2Title: 'Konfirmasi Akhir Penerimaan Bantuan',
      step2Desc: `Setelah dikonfirmasi, status pengiriman #${currentDetail.id_pengiriman} akan disimpan sebagai "${targetStatus}".`,
      summary: `Pengiriman #${currentDetail.id_pengiriman} • ${currentDetail.nama_posko} • Status akhir: ${targetStatus}`,
      risk: hasDiff ? 'error' : 'primary',
      onConfirm: async () => {
        setConfirmSubmitting(true);
        setConfirmError('');
        try {
          const payload = {
            catatan: catatanKonfirmasi.trim() || null,
            items: rows.map((r) => ({
              id_detail_pengiriman: r.id_detail_pengiriman,
              jumlah_diterima: Number(r.recv),
              catatan_selisih: String(r.note || '').trim() || null,
            })),
          };

          const res = await apiRequest(`/pengiriman/${currentDetail.id_pengiriman}/konfirmasi`, {
            method: 'POST',
            body: payload,
          });
          setFeedback(res.message || `Konfirmasi pengiriman #${currentDetail.id_pengiriman} berhasil disimpan.`);
          await fetchAll(currentDetail.id_pengiriman);
        } catch (err) {
          setConfirmError(err.message || 'Gagal menyimpan konfirmasi penerimaan.');
        } finally {
          setConfirmSubmitting(false);
        }
      },
    });
  };

  // Handler multi-item Form Ajukan Kebutuhan Posko
  const addReqRow = () => {
    setReqError('');
    setReqItems((prev) => [
      ...prev,
      {
        rowId: nextReqRowId,
        id_bahan: bahanList[0] ? String(bahanList[0].id_bahan) : '',
        jumlah_diminta: '',
      },
    ]);
    setNextReqRowId((n) => n + 1);
  };

  const updateReqRow = (rowId, patch) => {
    setReqError('');
    setReqItems((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)));
  };

  const removeReqRow = (rowId) => {
    setReqError('');
    setReqItems((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.rowId !== rowId)));
  };

  const askReq = () => {
    setReqError('');
    setFeedback('');

    if (reqItems.length === 0) {
      setReqError('Tambahkan minimal 1 bahan bantuan.');
      return;
    }

    const seen = new Set();
    const normalizedItems = [];
    for (let i = 0; i < reqItems.length; i += 1) {
      const row = reqItems[i];
      const idBahanNum = Number(row.id_bahan);
      const qtyNum = parseInt(row.jumlah_diminta, 10);

      if (!idBahanNum) {
        setReqError(`Baris ke-${i + 1}: Pilih bahan bantuan terlebih dahulu.`);
        return;
      }
      if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
        setReqError(`Baris ke-${i + 1}: Jumlah kebutuhan wajib minimal 1.`);
        return;
      }
      if (seen.has(idBahanNum)) {
        const b = bahanList.find((x) => x.id_bahan === idBahanNum);
        setReqError(`Bahan "${b?.nama_bahan || idBahanNum}" dipilih lebih dari sekali. Gabungkan jumlahnya pada 1 baris.`);
        return;
      }
      seen.add(idBahanNum);
      normalizedItems.push({ id_bahan: idBahanNum, jumlah_diminta: qtyNum });
    }

    const summaryText = normalizedItems
      .map((it) => {
        const b = bahanList.find((x) => x.id_bahan === it.id_bahan);
        return `${b?.nama_bahan || `#${it.id_bahan}`} (${it.jumlah_diminta} ${b?.satuan || ''})`;
      })
      .join(', ');

    dc.ask({
      step1Title: 'Konfirmasi Awal Pengajuan Kebutuhan',
      step1Desc: `Apakah Anda yakin ingin mengajukan permintaan kebutuhan ini untuk ${user?.nama_posko || 'posko Anda'}?`,
      step2Title: 'Konfirmasi Akhir Pengajuan Kebutuhan',
      step2Desc: 'Permintaan akan dikirim ke Admin Gudang dengan status awal "menunggu".',
      summary: `Kebutuhan: ${summaryText}${reqNote.trim() ? ` • Catatan: ${reqNote.trim()}` : ''}`,
      risk: 'primary',
      onConfirm: async () => {
        setReqSubmitting(true);
        setReqError('');
        try {
          const res = await apiRequest('/permintaan', {
            method: 'POST',
            body: {
              catatan: reqNote.trim() || null,
              items: normalizedItems,
            },
          });
          setReqItems([
            { rowId: nextReqRowId, id_bahan: bahanList[0] ? String(bahanList[0].id_bahan) : '', jumlah_diminta: '' },
          ]);
          setNextReqRowId((n) => n + 1);
          setReqNote('');
          setFeedback(res.message || 'Permintaan kebutuhan posko berhasil diajukan.');
          await fetchAll(selectedId);
        } catch (err) {
          setReqError(err.message || 'Gagal mengajukan permintaan kebutuhan.');
        } finally {
          setReqSubmitting(false);
        }
      },
    });
  };

  const askCancelPermintaan = (pp) => {
    if (pp.status !== 'menunggu') return;
    setReqError('');
    setFeedback('');
    dc.ask({
      step1Title: 'Konfirmasi Awal Batalkan Permintaan',
      step1Desc: `Apakah Anda yakin ingin membatalkan permintaan #REQ-${pp.id_permintaan}?`,
      step2Title: 'Konfirmasi Akhir Batalkan Permintaan',
      step2Desc: 'Permintaan yang dibatalkan tidak akan diproses oleh Admin Gudang.',
      summary: `#REQ-${pp.id_permintaan} • ${(pp.items || []).map((i) => `${i.nama_bahan} (${i.jumlah_diminta} ${i.satuan})`).join(', ')}`,
      risk: 'error',
      confirmLabel: 'Ya, Batalkan Permintaan',
      onConfirm: async () => {
        setReqSubmitting(true);
        setReqError('');
        try {
          const res = await apiRequest(`/permintaan/${pp.id_permintaan}/batal`, {
            method: 'PATCH',
          });
          setFeedback(res.message || `Permintaan #REQ-${pp.id_permintaan} berhasil dibatalkan.`);
          await fetchAll(selectedId);
        } catch (err) {
          setReqError(err.message || 'Gagal membatalkan permintaan.');
        } finally {
          setReqSubmitting(false);
        }
      },
    });
  };

  const detailView = currentDetail
    ? {
        ...currentDetail,
        tibaLabel: currentDetail.waktu_tiba ? formatDateTime(currentDetail.waktu_tiba) : 'Menunggu tiba',
        times: {
          direncanakan: formatShortTime(currentDetail.tanggal_dibuat),
          dalam_perjalanan: currentDetail.waktu_berangkat ? formatShortTime(currentDetail.waktu_berangkat) : '',
          terkirim: currentDetail.waktu_tiba ? formatShortTime(currentDetail.waktu_tiba) : '',
          final: currentDetail.konfirmasi?.waktu_konfirmasi
            ? formatShortTime(currentDetail.konfirmasi.waktu_konfirmasi)
            : '',
        },
        bukti: (currentDetail.bukti || []).map((b) => ({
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

  const metaTone =
    status === 'ada_selisih'
      ? 'bg-light-error-container text-light-on-error-container'
      : status === 'dikonfirmasi'
        ? 'bg-success-container text-on-success-container'
        : 'bg-warning-container text-on-warning-container';

  const s = {
    tab,
    setTab,
    loading,
    loadError,
    reload: () => fetchAll(selectedId),
    detailLoading,
    shipments,
    selectedId,
    currentShipment: detailView,
    selectShipment,
    status,
    finished,
    waitingDelivery,
    canConfirm,
    confirmSubmitting,
    rows,
    hasDiff,
    catatanKonfirmasi,
    setCatatanKonfirmasi,
    dc,
    bahanList,
    requests,
    reqItems,
    addReqRow,
    updateReqRow,
    removeReqRow,
    reqNote,
    setReqNote,
    reqSubmitting,
    askReq,
    askCancelPermintaan,
    times: detailView?.times || {},
    metaTone,
    metaText: finished ? (waitingDelivery ? 'Menunggu Tiba' : status || '—') : 'Menunggu Konfirmasi',
    setRecv: (detailId, v) => {
      setConfirmError('');
      setRecvAll((m) => ({ ...m, [detailId]: v }));
    },
    setNote: (detailId, v) => {
      setConfirmError('');
      setNotes((m) => ({ ...m, [detailId]: v }));
    },
    askConfirm,
    confirmError,
    reqError,
    feedback,
    clearFeedback: () => setFeedback(''),
  };

  return <ResponsivePage desktop={<KoordinatorDesktop s={s} />} mobile={<KoordinatorMobile s={s} />} />;
}
