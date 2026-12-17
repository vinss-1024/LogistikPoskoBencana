import { useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import {
  ROLES,
  getPenggunaList,
  nextPenggunaId,
  savePenggunaList,
} from '../../data/pengguna';
import { appendLogAktivitas, nowWibLabel } from '../../data/pengiriman';
import ManajemenPenggunaDesktop from './views/ManajemenPenggunaDesktop';
import ManajemenPenggunaMobile from './views/ManajemenPenggunaMobile';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ManajemenPengguna() {
  const dc = useDoubleConfirm();
  const [users, setUsers] = useState(() => getPenggunaList());
  const [editingId, setEditingId] = useState(null);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [peran, setPeran] = useState(ROLES[0]);

  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setNama('');
    setEmail('');
    setHp('');
    setPeran(ROLES[0]);
    setFormError('');
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setNama(user.nama);
    setEmail(user.email);
    setHp(user.hp);
    setPeran(user.peran);
    setFormError('');
    setFeedback('');
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    setFormError('');
    setFeedback('');

    const cleanNama = nama.trim();
    const cleanEmail = email.trim();
    const cleanHp = hp.trim();

    if (!cleanNama || !cleanEmail || !cleanHp || !peran) {
      setFormError('Semua field wajib diisi (Nama Lengkap, Email, Nomor HP, dan Peran).');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setFormError('Format email tidak valid. Contoh: dedi@posko.id');
      return;
    }
    if (!ROLES.includes(peran)) {
      setFormError('Peran pengguna tidak valid.');
      return;
    }

    const dupEmail = users.some(
      (u) => u.id !== editingId && u.email.trim().toLowerCase() === cleanEmail.toLowerCase(),
    );
    if (dupEmail) {
      setFormError(`Email "${cleanEmail}" sudah digunakan oleh pengguna lain.`);
      return;
    }

    const now = nowWibLabel();

    if (editingId) {
      const updated = users.map((u) =>
        u.id === editingId
          ? { ...u, nama: cleanNama, email: cleanEmail, hp: cleanHp, peran }
          : u,
      );
      setUsers(updated);
      savePenggunaList(updated);
      appendLogAktivitas({
        id: `#${editingId}`,
        pengguna: 'Rina Kusuma',
        aktivitas: 'UPDATE_PENGGUNA',
        tone: 'info',
        tabel: 'pengguna',
        keterangan: `Memperbarui data pengguna ${cleanNama} (${peran})`,
        waktu: now.fullTime,
      });
      resetForm();
      setFeedback(`Data pengguna "${cleanNama}" berhasil diperbarui.`);
      return;
    }

    const newId = nextPenggunaId(users);
    if (users.some((u) => u.id === newId)) {
      setFormError(`ID pengguna ${newId} terdeteksi duplikat.`);
      return;
    }

    const created = {
      id: newId,
      nama: cleanNama,
      email: cleanEmail,
      hp: cleanHp,
      peran,
      status: 'Aktif',
    };
    const updated = [...users, created];
    setUsers(updated);
    savePenggunaList(updated);
    appendLogAktivitas({
      id: `#${newId}`,
      pengguna: 'Rina Kusuma',
      aktivitas: 'TAMBAH_PENGGUNA',
      tone: 'success',
      tabel: 'pengguna',
      keterangan: `Menambahkan pengguna ${cleanNama} (${peran})`,
      waktu: now.fullTime,
    });
    resetForm();
    setFeedback(`Pengguna baru "${cleanNama}" (${newId}) berhasil ditambahkan.`);
  };

  const askDelete = (user) => {
    setFormError('');
    setFeedback('');
    dc.ask({
      step1Title: 'Konfirmasi Awal Hapus Pengguna',
      step1Desc: `Apakah Anda yakin ingin menghapus akun pengguna "${user.nama}"?`,
      step2Title: 'Konfirmasi Akhir Hapus Pengguna',
      step2Desc: 'Data pengguna yang dihapus tidak dapat dikembalikan.',
      summary: `${user.id} • ${user.nama} (${user.email}) • Peran: ${user.peran}`,
      risk: 'error',
      confirmLabel: 'Ya, Hapus Pengguna',
      onConfirm: () => {
        const updated = users.filter((u) => u.id !== user.id);
        setUsers(updated);
        savePenggunaList(updated);
        if (editingId === user.id) {
          resetForm();
        }
        const now = nowWibLabel();
        appendLogAktivitas({
          id: `#${user.id}`,
          pengguna: 'Rina Kusuma',
          aktivitas: 'HAPUS_PENGGUNA',
          tone: 'error',
          tabel: 'pengguna',
          keterangan: `Menghapus pengguna ${user.nama} (${user.id})`,
          waktu: now.fullTime,
        });
        setFeedback(`Pengguna "${user.nama}" berhasil dihapus.`);
      },
    });
  };

  const s = {
    users,
    roles: ROLES,
    editingId,
    nama, setNama,
    email, setEmail,
    hp, setHp,
    peran, setPeran,
    formError,
    feedback,
    clearFeedback: () => setFeedback(''),
    startEdit,
    cancelEdit: resetForm,
    handleSubmit,
    askDelete,
    dc,
  };

  return (
    <ResponsivePage
      desktop={<ManajemenPenggunaDesktop s={s} />}
      mobile={<ManajemenPenggunaMobile s={s} />}
    />
  );
}
