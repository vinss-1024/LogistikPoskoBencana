import AdminLayout from '../../../layouts/AdminLayout';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { formatRoleLabel } from '../../../utils/format';

export default function ManajemenPenggunaDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
            <span className="font-title text-title-md text-light-on-surface">Manajemen Pengguna</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Daftar & Form Pengguna</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">Kelola akun Admin, Pengirim, dan Koordinator Posko.</p>
          </div>

          {s.loadError && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-md">{s.loadError}</span>
              <button type="button" onClick={s.reload} className="px-3 py-1 rounded border border-light-error font-label text-label-sm">
                Muat Ulang
              </button>
            </div>
          )}

          {s.feedback && (
            <div role="status" className="rounded-md border border-light-secondary bg-light-secondary-container text-light-on-secondary-container px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-md">{s.feedback}</span>
              </div>
              <button type="button" aria-label="Tutup notifikasi" onClick={s.clearFeedback} className="p-1 rounded hover:bg-light-surface-container">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                {s.editingId ? `Edit Pengguna (#${s.editingId})` : 'Tambah Pengguna Baru'}
              </h2>
              {s.editingId && (
                <button
                  type="button"
                  onClick={s.cancelEdit}
                  className="text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm underline"
                >
                  Batal Edit
                </button>
              )}
            </div>
            {s.formError && (
              <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <span className="font-body text-body-sm">{s.formError}</span>
              </div>
            )}
            <form className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end" onSubmit={s.handleSubmit} noValidate>
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Nama Lengkap</span>
                <input
                  type="text"
                  placeholder="Contoh: Dedi Kurniawan"
                  value={s.nama}
                  onChange={(e) => s.setNama(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Email</span>
                <input
                  type="email"
                  placeholder="dedi@logistik.id"
                  value={s.email}
                  onChange={(e) => s.setEmail(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">
                  {s.editingId ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi'}
                </span>
                <input
                  type="password"
                  placeholder={s.editingId ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter'}
                  value={s.password}
                  onChange={(e) => s.setPassword(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Nomor HP</span>
                <input
                  type="tel"
                  placeholder="0812..."
                  value={s.noHp}
                  onChange={(e) => s.setNoHp(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface tabular-nums"
                />
              </label>
              <label className="md:col-span-5 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Peran</span>
                <select
                  value={s.idRole}
                  onChange={(e) => s.setIdRole(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                >
                  {s.roles.map((r) => (
                    <option key={r.id_role} value={String(r.id_role)}>{formatRoleLabel(r.nama_role)}</option>
                  ))}
                </select>
              </label>
              <div className="md:col-span-3 flex items-center gap-gutter-sm">
                <button type="submit" disabled={s.saving} className="w-full px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60">
                  <span className="font-label text-label-lg">
                    {s.saving ? 'Menyimpan...' : s.editingId ? 'Simpan Perubahan' : 'Simpan'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Nama Pengguna</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Email</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Nomor HP</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Peran</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Status Aktif</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {s.loading ? (
                    <tr>
                      <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Memuat daftar pengguna...
                      </td>
                    </tr>
                  ) : s.users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Belum ada data pengguna. Tambahkan pengguna baru melalui form di atas.
                      </td>
                    </tr>
                  ) : (
                    s.users.map((u) => {
                      const isSelf = u.id_user === s.currentUserId;
                      return (
                        <tr key={u.id_user} className={s.editingId === u.id_user ? 'bg-light-secondary-container/30' : 'hover:bg-light-surface-container-low transition-colors duration-state-change'}>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex flex-col">
                              <span className="font-label text-label-lg text-light-on-surface">{u.nama}</span>
                              <span className="font-mono text-[11px] text-light-on-surface-variant">{`#${u.id_user}`}</span>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className="font-body text-body-md text-light-on-surface-variant">{u.email}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className="font-body text-body-md text-light-on-surface tabular-nums">{u.no_hp || '—'}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className="font-body text-body-md text-light-on-surface">{formatRoleLabel(u.nama_role)}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${u.status_aktif ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container-highest text-light-on-surface-variant'}`}>
                              {u.status_aktif ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            <div className="inline-flex items-center gap-3">
                              <button type="button" onClick={() => s.startEdit(u)} className="text-light-primary hover:underline">
                                <span className="font-label text-label-lg">Edit</span>
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  disabled={s.saving}
                                  onClick={() => s.askToggleStatus(u)}
                                  className={`${u.status_aktif ? 'text-light-error' : 'text-success'} hover:underline disabled:opacity-50`}
                                >
                                  <span className="font-label text-label-lg">
                                    {u.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </AdminLayout>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
