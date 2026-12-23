import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { formatRoleLabel } from '../../../utils/format';

export default function ManajemenPenggunaMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <MenuButton />
            <span className="font-title text-title-md text-light-on-surface truncate">Manajemen Pengguna</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Daftar & Form Pengguna</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Kelola akun Admin, Pengirim, dan Koordinator Posko.</p>
          </div>

          {s.loadError && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-sm">{s.loadError}</span>
              <button type="button" onClick={s.reload} className="px-2.5 py-1 rounded border border-light-error font-label text-label-sm shrink-0">
                Ulangi
              </button>
            </div>
          )}

          {s.feedback && (
            <div role="status" className="rounded-md border border-light-secondary bg-light-secondary-container text-light-on-secondary-container px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm">{s.feedback}</span>
              </div>
              <button type="button" aria-label="Tutup notifikasi" onClick={s.clearFeedback} className="p-1 rounded hover:bg-light-surface-container">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                {s.editingId ? `Edit Pengguna (#${s.editingId})` : 'Tambah Pengguna Baru'}
              </h2>
              {s.editingId && (
                <button type="button" onClick={s.cancelEdit} className="text-light-on-surface-variant font-label text-label-sm underline">
                  Batal Edit
                </button>
              )}
            </div>
            {s.formError && (
              <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <span className="font-body text-body-sm">{s.formError}</span>
              </div>
            )}
            <form className="flex flex-col gap-3" onSubmit={s.handleSubmit} noValidate>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Nama Lengkap</span>
                <input
                  type="text"
                  placeholder="Contoh: Dedi Kurniawan"
                  value={s.nama}
                  onChange={(e) => s.setNama(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Email</span>
                <input
                  type="email"
                  placeholder="dedi@logistik.id"
                  value={s.email}
                  onChange={(e) => s.setEmail(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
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
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Nomor HP</span>
                  <input
                    type="tel"
                    placeholder="0812..."
                    value={s.noHp}
                    onChange={(e) => s.setNoHp(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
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
              </div>
              <button type="submit" disabled={s.saving} className="w-full px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60">
                <span className="font-label text-label-lg">
                  {s.saving ? 'Menyimpan...' : s.editingId ? 'Simpan Perubahan' : 'Simpan'}
                </span>
              </button>
            </form>
          </section>

          <section className="flex flex-col gap-2.5">
            {s.loading ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Memuat daftar pengguna...
              </div>
            ) : s.users.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Belum ada data pengguna.
              </div>
            ) : (
              s.users.map((u) => {
                const isSelf = u.id_user === s.currentUserId;
                return (
                  <article key={u.id_user} className={`border rounded-md p-3.5 flex flex-col gap-1.5 ${s.editingId === u.id_user ? 'bg-light-secondary-container/30 border-light-primary' : 'bg-light-surface-container-lowest border-light-outline-variant'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-label text-label-lg text-light-on-surface truncate">{u.nama}</span>
                        <span className="font-mono text-[11px] text-light-on-surface-variant">{`#${u.id_user}`}</span>
                      </div>
                      <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full shrink-0 ${u.status_aktif ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container-highest text-light-on-surface-variant'}`}>
                        {u.status_aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{`${u.email}${u.no_hp ? ` • ${u.no_hp}` : ''}`}</span>
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-light-outline-variant">
                      <span className="font-body text-body-sm text-light-on-surface">{`Peran: ${formatRoleLabel(u.nama_role)}`}</span>
                      <div className="flex items-center gap-3">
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
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </main>
      </AdminMobileLayout>
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
