import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import {
  appendLogAktivitas,
  findPengiriman,
  getPengirimanList,
  nowWibLabel,
  savePengirimanList,
} from '../../data/pengiriman';
import DetailTugasDesktop from './views/DetailTugasDesktop';
import DetailTugasMobile from './views/DetailTugasMobile';

const SUDAH_TIBA = ['terkirim', 'dikonfirmasi', 'ada_selisih'];

export default function DetailTugas() {
  const { kode } = useParams();
  const initialData = findPengiriman(kode);
  const dc = useDoubleConfirm();
  const [data, setData] = useState(initialData);
  const [status, setStatus] = useState(initialData?.status);
  const [uploaded, setUploaded] = useState(!!initialData && SUDAH_TIBA.includes(initialData.status));
  const [keterangan, setKeterangan] = useState(initialData?.foto?.keterangan ?? '');
  const [feedback, setFeedback] = useState('');

  if (!data) return <Navigate to="/pengirim/tugas" replace />;

  const alreadySent = SUDAH_TIBA.includes(status);
  const canStart = status === 'direncanakan';

  const startJourney = () => {
    if (!canStart) return;
    const now = nowWibLabel();
    const updatedItem = {
      ...data,
      status: 'dalam_perjalanan',
      berangkat: now.fullTime,
      times: { ...data.times, dalam_perjalanan: now.shortTime },
    };
    const nextList = getPengirimanList().map((p) => (p.kode === data.kode ? updatedItem : p));
    savePengirimanList(nextList);
    appendLogAktivitas({
      id: `#${data.kode}`,
      pengguna: data.pengirim,
      aktivitas: 'MULAI_PERJALANAN',
      tone: 'warning',
      tabel: 'pengiriman',
      keterangan: `Memulai perjalanan pengiriman #${data.kode} ke ${data.posko}`,
      waktu: now.fullTime,
    });
    setData(updatedItem);
    setStatus('dalam_perjalanan');
    setFeedback(`Perjalanan pengiriman #${data.kode} telah dimulai.`);
  };

  const askDeliver = () =>
    dc.ask({
      step1Title: 'Konfirmasi Awal Tandai Terkirim',
      step1Desc: `Apakah Anda yakin seluruh bantuan untuk ${data.posko} sudah diserahkan dan foto bukti sudah sesuai?`,
      step2Title: 'Konfirmasi Akhir Tandai Terkirim',
      step2Desc: 'Status pengiriman akan berubah menjadi terkirim dan diteruskan ke Koordinator Posko untuk konfirmasi penerimaan.',
      summary: `Pengiriman #${data.kode} • Tujuan: ${data.posko} (${data.kecamatan}) • ${data.items.length} jenis bahan`,
      onConfirm: () => {
        const now = nowWibLabel();
        const noteText = keterangan.trim() || 'Bantuan sudah diturunkan di tenda logistik utama.';
        const updatedItem = {
          ...data,
          status: 'terkirim',
          tiba: now.fullTime,
          times: { ...data.times, terkirim: now.shortTime },
          foto: {
            waktu: now.fullTime,
            latlng: data.foto?.latlng || '-7.094210, 107.125400',
            keterangan: noteText,
          },
        };
        const nextList = getPengirimanList().map((p) => (p.kode === data.kode ? updatedItem : p));
        savePengirimanList(nextList);
        appendLogAktivitas({
          id: `#${data.kode}`,
          pengguna: data.pengirim,
          aktivitas: 'UPLOAD_BUKTI',
          tone: 'info',
          tabel: 'bukti_pengiriman',
          keterangan: `Unggah foto bukti & tandai terkirim #${data.kode} di ${data.posko}`,
          waktu: now.fullTime,
        });
        setData(updatedItem);
        setStatus('terkirim');
        setFeedback(`Pengiriman #${data.kode} berhasil ditandai terkirim.`);
      },
    });

  // Tombol aktif hanya jika sudah dalam perjalanan, ada foto bukti, dan belum ditandai terkirim.
  const s = {
    status,
    uploaded,
    upload: () => setUploaded(true),
    keterangan,
    setKeterangan,
    canStart,
    startJourney,
    askDeliver,
    alreadySent,
    dc,
    canDeliver: status === 'dalam_perjalanan' && uploaded && !alreadySent,
    feedback,
    clearFeedback: () => setFeedback(''),
  };
  return <ResponsivePage desktop={<DetailTugasDesktop s={s} d={data} />} mobile={<DetailTugasMobile s={s} d={data} />} />;
}
