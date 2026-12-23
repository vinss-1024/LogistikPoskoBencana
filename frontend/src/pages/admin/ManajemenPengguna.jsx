import { useCallback, useEffect, useState } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import useDoubleConfirm from '../../hooks/useDoubleConfirm';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import { formatRoleLabel } from '../../utils/format';
import ManajemenPenggunaDesktop from './views/ManajemenPenggunaDesktop';
import ManajemenPenggunaMobile from './views/ManajemenPenggunaMobile';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ManajemenPengguna() {
  const dc = useDoubleConfirm();
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [noHp, setNoHp] = useState('');
  const [idRole, setIdRole] = useState('');

  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [usersRes, rolesRes] = await Promise.all([
        apiRequest('/users'),
        apiRequest('/roles'),
      ]);
      const roleRows = rolesRes.data || [];
      setUsers(usersRes.data || []);
      setRoles(roleRows);
      setIdRole((prev) => {
        if (prev && roleRows.some((r) => String(r.id_role) === String(prev))) return prev;
        return roleRows[0] ? String(roleRows[0].id_role) : '';
      });
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat daftar pengguna dan role.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setNama('');
    setEmail('');
    setPassword('');
    setNoHp('');
    setIdRole(roles[0] ? String(roles[0].id_role) : '');
    setFormError('');
  }, [roles]);

  const startEdit = (u) => {
    setEditingId(u.id_user);
    setNama(u.nama || '');
    setEmail(u.email || '');
    setPassword('');
    setNoHp(u.no_hp || '');
    setIdRole(String(u.id_role));
    setFormError('');
    setFeedback('');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setFormError('');
    setFeedback('');

    const cleanNama = nama.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanHp = noHp.trim();

    if (!cleanNama || !cleanEmail || !idRole) {
      setFormError('Nama Lengkap, Email, dan Peran wajib diisi.');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setFormError('Format email tidak valid. Contoh: dedi@logistik.id');
      return;
    }
    if (!editingId && password.length < 6) {
      setFormError('Kata sandi wajib diisi minimal 6 karakter untuk pengguna baru.');
      return;
    }
    if (editingId && password !== '' && password.length < 6) {
      setFormError('Kata sandi baru minimal 6 karakter (atau kosongkan jika tidak ingin diubah).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nama: cleanNama,
        email: cleanEmail,
        no_hp: cleanHp || null,
        id_role: Number(idRole),
      };
      if (password !== '') {
        payload.password = password;
      }

      if (editingId) {
        const res = await apiRequest(`/users/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
        resetForm();
        setFeedback(res.message || `Data pengguna "${cleanNama}" berhasil diperbarui.`);
      } else {
        const res = await apiRequest('/users', {
          method: 'POST',
          body: payload,
        });
        resetForm();
        setFeedback(res.message || `Pengguna baru "${cleanNama}" berhasil ditambahkan.`);
      }
      await fetchAll();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data pengguna.');
    } finally {
      setSaving(false);
    }
  };

  const askToggleStatus = (u) => {
    setFormError('');
    setFeedback('');
    const nextStatus = !u.status_aktif;
    const isDeactivating = !nextStatus;

    dc.ask({
      step1Title: isDeactivating ? 'Konfirmasi Awal Nonaktifkan Pengguna' : 'Konfirmasi Awal Aktifkan Pengguna',
      step1Desc: isDeactivating
        ? `Apakah Anda yakin ingin menonaktifkan akun "${u.nama}"?`
        : `Apakah Anda yakin ingin mengaktifkan kembali akun "${u.nama}"?`,
      step2Title: isDeactivating ? 'Konfirmasi Akhir Nonaktifkan Pengguna' : 'Konfirmasi Akhir Aktifkan Pengguna',
      step2Desc: isDeactivating
        ? 'Pengguna yang dinonaktifkan tidak akan dapat login maupun mengakses API.'
        : 'Pengguna akan kembali dapat login sesuai perannya.',
      summary: `#${u.id_user} • ${u.nama} (${u.email}) • Peran: ${formatRoleLabel(u.nama_role)}`,
      risk: isDeactivating ? 'error' : 'primary',
      confirmLabel: isDeactivating ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan',
      onConfirm: async () => {
        setSaving(true);
        setFormError('');
        try {
          const res = await apiRequest(`/users/${u.id_user}/status`, {
            method: 'PATCH',
            body: { status_aktif: nextStatus },
          });
          setFeedback(res.message || `Status pengguna "${u.nama}" berhasil diperbarui.`);
          await fetchAll();
        } catch (err) {
          setFormError(err.message || 'Gagal mengubah status pengguna.');
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const s = {
    users,
    roles,
    loading,
    loadError,
    reload: fetchAll,
    saving,
    currentUserId: currentUser?.id_user,
    editingId,
    nama,
    setNama,
    email,
    setEmail,
    password,
    setPassword,
    noHp,
    setNoHp,
    idRole,
    setIdRole,
    formError,
    feedback,
    clearFeedback: () => setFeedback(''),
    startEdit,
    cancelEdit: resetForm,
    handleSubmit,
    askToggleStatus,
    dc,
  };

  return (
    <ResponsivePage
      desktop={<ManajemenPenggunaDesktop s={s} />}
      mobile={<ManajemenPenggunaMobile s={s} />}
    />
  );
}
