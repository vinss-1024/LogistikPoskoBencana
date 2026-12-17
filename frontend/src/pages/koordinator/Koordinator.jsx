import { useMemo, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { getBahanList } from '../../data/stok';
import {
  appendLogAktivitas,
  getKoordinatorRequests,
  getPengirimanList,
  nowWibLabel,
  saveKoordinatorRequests,
  savePengirimanList,
} from '../../data/pengiriman';
import KoordinatorDesktop from './views/KoordinatorDesktop';
import KoordinatorMobile from './views/KoordinatorMobile';

const INITIAL_P004_RECV = { Beras: '100', 'Air Mineral': '28', 'Minyak Goreng': '20' };
const INITIAL_P004_NOTE = { 'Air Mineral': '2 dus botol penyok dan bocor' };

function buildRecvState(shipment) {
  if (!shipment) return {};
  if (shipment.kode === 'P004' && shipment.status === 'terkirim') {
    return { ...INITIAL_P004_RECV };
  }
  const map = {};
  for (const it of shipment.items) {
    map[it.nama] = String(it.terima ?? it.kirim);
  }
  return map;
}

function buildNoteState(shipment) {
  if (!shipment) return {};
  if (shipment.kode === 'P004' && shipment.status === 'terkirim') {
    return { ...INITIAL_P004_NOTE };
  }
  return shipment.itemNotes ? { ...shipment.itemNotes } : {};
}

export default function Koordinator() {
  const dc = useDoubleConfirm();
  const [tab, setTab] = useState('pengiriman');
  const [shipments, setShipments] = useState(() => getPengirimanList());
  const melatiShipments = useMemo(
    () => shipments.filter((p) => p.posko === 'Posko Melati'),
    [shipments],
  );

  const defaultSelected = useMemo(
    () => melatiShipments.find((p) => p.kode === 'P004')?.kode || melatiShipments[0]?.kode || 'P004',
    [melatiShipments],
  );

  const [selectedKode, setSelectedKode] = useState(defaultSelected);
  const currentShipment = useMemo(
    () => melatiShipments.find((p) => p.kode === selectedKode) || melatiShipments[0],
    [melatiShipments, selectedKode],
  );

  const [recv, setRecvAll] = useState(() => buildRecvState(currentShipment));
  const [notes, setNotes] = useState(() => buildNoteState(currentShipment));
  const [edited, setEdited] = useState(false);

  const bahanOptions = useMemo(
    () => getBahanList().map((b) => `${b.nama} (${b.unit})`),
    [],
  );

  const [requests, setRequests] = useState(() => getKoordinatorRequests());
  const [reqBahan, setReqBahan] = useState(bahanOptions[0] || 'Beras (kg)');
  const [reqQty, setReqQty] = useState('');
  const [reqNote, setReqNote] = useState('');

  const [confirmError, setConfirmError] = useState('');
  const [reqError, setReqError] = useState('');
  const [feedback, setFeedback] = useState('');

  const selectShipment = (kode) => {
    const target = melatiShipments.find((p) => p.kode === kode);
    if (!target) return;
    setSelectedKode(kode);
    setRecvAll(buildRecvState(target));
    setNotes(buildNoteState(target));
    setEdited(false);
    setConfirmError('');
    setFeedback('');
  };

  const status = currentShipment?.status || 'terkirim';
  const finished = status !== 'terkirim';
  const waitingDelivery = status === 'direncanakan' || status === 'dalam_perjalanan';

  // Hitung selisih diterima vs dikirim (aturan: selisih → status ada_selisih secara otomatis).
  const rows = (currentShipment?.items || []).map((it) => {
    const r = parseInt(recv[it.nama] ?? '', 10);
    const validNum = Number.isFinite(r) && r >= 0;
    const diff = validNum ? r - it.kirim : 0;
    return {
      nama: it.nama,
      kirim: it.kirim,
      unit: it.unit,
      recv: recv[it.nama] ?? '',
      note: notes[it.nama] ?? '',
      bad: !validNum || diff !== 0,
      invalidNum: !validNum,
      diffText: !validNum
        ? 'Tidak valid'
        : diff === 0
          ? edited
            ? `0 ${it.unit} (Sesuai)`
            : '0 (Sesuai)'
          : `${diff > 0 ? '+' : ''}${diff} ${it.unit}`,
    };
  });

  const hasDiff = rows.some((r) => r.bad);

  const askConfirm = () => {
    if (!currentShipment || finished) return;
    setConfirmError('');
    setFeedback('');

    const badNum = rows.find((r) => r.invalidNum);
    if (badNum) {
      setConfirmError(`Jumlah diterima untuk ${badNum.nama} harus berupa angka 0 atau lebih.`);
      return;
    }

    const missingNote = rows.find((r) => r.bad && !String(r.note || '').trim());
    if (missingNote) {
      setConfirmError(`Catatan selisih wajib diisi untuk ${missingNote.nama}.`);
      return;
    }

    const target = hasDiff ? 'ada_selisih' : 'dikonfirmasi';
    dc.ask({
      step1Title: 'Konfirmasi Awal Penerimaan Bantuan',
      step1Desc: `Apakah Anda yakin jumlah penerimaan dan catatan selisih untuk pengiriman #${currentShipment.kode} sudah sesuai?`,
      step2Title: 'Konfirmasi Akhir Penerimaan Bantuan',
      step2Desc: `Setelah dikonfirmasi, status pengiriman #${currentShipment.kode} akan disimpan sebagai ${target}.`,
      summary: `Pengiriman #${currentShipment.kode} • Posko Melati • Status akhir: ${target}`,
      risk: hasDiff ? 'error' : 'primary',
      onConfirm: () => {
        const now = nowWibLabel();
        const updatedItems = currentShipment.items.map((it) => ({
          ...it,
          terima: parseInt(recv[it.nama] || '0', 10),
        }));
        const selisihNotes = rows
          .filter((r) => r.bad && r.note.trim())
          .map((r) => `${r.nama}: ${r.note.trim()}`)
          .join('; ');

        const updatedShipment = {
          ...currentShipment,
          status: target,
          times: { ...currentShipment.times, final: now.shortTime },
          items: updatedItems,
          itemNotes: { ...notes },
          catatanSelisih: hasDiff ? selisihNotes : undefined,
        };

        const nextList = getPengirimanList().map((p) =>
          p.kode === currentShipment.kode ? updatedShipment : p,
        );
        savePengirimanList(nextList);
        setShipments(nextList);

        appendLogAktivitas({
          id: `#${currentShipment.kode}`,
          pengguna: 'Siti Aminah',
          aktivitas: hasDiff ? 'KONFIRMASI_SELISIH' : 'KONFIRMASI_TERIMA',
          tone: hasDiff ? 'error' : 'success',
          tabel: 'konfirmasi_penerimaan',
          keterangan: hasDiff
            ? `Konfirmasi #${currentShipment.kode} dengan selisih (${selisihNotes})`
            : `Konfirmasi penerimaan #${currentShipment.kode} sesuai`,
          waktu: now.fullTime,
        });
        setFeedback(`Konfirmasi penerimaan #${currentShipment.kode} berhasil disimpan sebagai ${target}.`);
      },
    });
  };

  const askReq = () => {
    setReqError('');
    setFeedback('');
    const qtyNum = parseInt(reqQty, 10);
    if (!reqQty || !Number.isFinite(qtyNum) || qtyNum <= 0) {
      setReqError('Jumlah kebutuhan wajib diisi minimal 1.');
      return;
    }

    const [name, unitPart] = reqBahan.split(' (');
    const unit = unitPart ? unitPart.replace(')', '') : '';
    const note = reqNote.trim() || '—';
    dc.ask({
      step1Title: 'Konfirmasi Awal Pengajuan Kebutuhan',
      step1Desc: 'Apakah Anda yakin ingin mengajukan kebutuhan bantuan ini untuk Posko Melati?',
      step2Title: 'Konfirmasi Akhir Pengajuan Kebutuhan',
      step2Desc: 'Permintaan akan dikirim ke Admin Gudang dengan status awal diproses.',
      summary: `Bahan: ${name} (${qtyNum} ${unit}) • Keterangan: ${note}`,
      risk: 'primary',
      onConfirm: () => {
        const now = nowWibLabel();
        const nextReqs = [
          { bahan: name, qty: String(qtyNum), unit, tanggal: now.date, note, status: 'diproses' },
          ...requests,
        ];
        setRequests(nextReqs);
        saveKoordinatorRequests(nextReqs);
        appendLogAktivitas({
          id: '#REQ',
          pengguna: 'Siti Aminah',
          aktivitas: 'AJUKAN_KEBUTUHAN',
          tone: 'info',
          tabel: 'kebutuhan_posko',
          keterangan: `Mengajukan ${name} (${qtyNum} ${unit}) untuk Posko Melati`,
          waktu: now.fullTime,
        });
        setReqQty('');
        setReqNote('');
        setFeedback(`Pengajuan kebutuhan ${name} (${qtyNum} ${unit}) berhasil dikirim.`);
      },
    });
  };

  const metaTone =
    status === 'ada_selisih'
      ? 'bg-light-error-container text-light-on-error-container'
      : status === 'dikonfirmasi'
        ? 'bg-success-container text-on-success-container'
        : 'bg-warning-container text-on-warning-container';

  const s = {
    tab, setTab,
    melatiShipments,
    currentShipment,
    selectShipment,
    status,
    finished,
    waitingDelivery,
    rows,
    hasDiff,
    dc,
    requests,
    bahanOptions,
    times: currentShipment?.times || {},
    metaTone,
    metaText: finished ? (waitingDelivery ? 'Menunggu Tiba' : status) : 'Menunggu',
    setRecv: (nama, v) => {
      setEdited(true);
      setConfirmError('');
      setRecvAll((m) => ({ ...m, [nama]: v }));
    },
    setNote: (nama, v) => {
      setConfirmError('');
      setNotes((m) => ({ ...m, [nama]: v }));
    },
    askConfirm,
    askReq,
    reqBahan, setReqBahan,
    reqQty, setReqQty: (v) => { setReqError(''); setReqQty(v); },
    reqNote, setReqNote,
    confirmError,
    reqError,
    feedback,
    clearFeedback: () => setFeedback(''),
  };

  return <ResponsivePage desktop={<KoordinatorDesktop s={s} />} mobile={<KoordinatorMobile s={s} />} />;
}
