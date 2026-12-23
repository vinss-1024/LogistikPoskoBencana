import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import { useAuth } from '../../../context/AuthContext';

export default function DaftarTugasDesktop({ s }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const namaPengirim = user?.nama || 'Pengirim';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin flex items-center justify-between gap-gutter-md sticky top-0 z-30">
        <div className="flex items-center gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
            </div>
            <span className="font-title text-title-md text-light-on-surface">PoskoLogistik</span>
          </div>
          <div className="h-6 w-px bg-light-outline-variant hidden sm:block"></div>
          <span className="font-label text-label-lg text-light-primary hidden sm:inline">Daftar Tugas Pengirim</span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="font-body text-body-md text-light-on-surface hidden sm:inline">{`${namaPengirim} (Pengirim)`}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
            <span className="font-label text-label-sm">Keluar</span>
          </button>
        </div>
      </header>
      <div className="flex-1 flex flex-col min-w-0 max-w-7xl w-full mx-auto">
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Tugas Pengiriman Saya</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{`Hanya menampilkan pengiriman yang ditugaskan kepada ${namaPengirim}.`}</p>
          </div>

          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-md">{s.error}</span>
              <button type="button" onClick={s.reload} className="px-3 py-1 rounded border border-light-error font-label text-label-sm">
                Muat Ulang
              </button>
            </div>
          )}

          <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Total Tugas</h2>
                <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">list_alt</span>
              </header>
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-display-md text-light-on-surface tabular-nums">{s.total}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">pengiriman ditugaskan</span>
              </div>
            </article>
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Belum Dimulai</h2>
                <span className="material-symbols-outlined text-[20px] text-info" aria-hidden="true">schedule</span>
              </header>
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-display-md text-info tabular-nums">{s.direncanakan}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">status direncanakan</span>
              </div>
            </article>
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Dalam Perjalanan</h2>
                <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">local_shipping</span>
              </header>
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-display-md text-warning tabular-nums">{s.dalamPerjalanan}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">perlu diselesaikan</span>
              </div>
            </article>
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Tugas Terbaru</h2>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                        <span className="font-label text-label-sm uppercase">ID</span>
                      </th>
                      <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                        <span className="font-label text-label-sm uppercase">Posko Tujuan</span>
                      </th>
                      <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                        <span className="font-label text-label-sm uppercase">Tanggal</span>
                      </th>
                      <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                        <span className="font-label text-label-sm uppercase">Item</span>
                      </th>
                      <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                        <span className="font-label text-label-sm uppercase">Status</span>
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
                          Memuat daftar tugas pengiriman...
                        </td>
                      </tr>
                    ) : s.tasks.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                          Belum ada tugas pengiriman yang ditugaskan kepada Anda.
                        </td>
                      </tr>
                    ) : (
                      s.tasks.map((t) => {
                        const activeTask = t.status === 'direncanakan' || t.status === 'dalam_perjalanan';
                        return (
                          <tr key={t.id_pengiriman} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                            <td className="px-gutter-md py-3.5">
                              <span className="font-mono text-mono-sm text-light-primary">{`#${t.id_pengiriman}`}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-md text-light-on-surface">
                                {`${t.nama_posko}${t.desa_kecamatan ? ` (${t.desa_kecamatan})` : ''}`}
                              </span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{t.tanggalLabel}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-md text-light-on-surface tabular-nums">{`${t.jumlah_item} bahan`}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <StatusBadge status={t.status} className="px-2.5 py-1" />
                            </td>
                            <td className="px-gutter-md py-3.5 text-right">
                              {activeTask ? (
                                <Link to={`/pengirim/tugas/${t.id_pengiriman}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                                  <span className="font-label text-label-sm">Buka Tugas</span>
                                </Link>
                              ) : (
                                <Link to={`/pengirim/tugas/${t.id_pengiriman}`} className="text-light-primary hover:underline">
                                  <span className="font-label text-label-lg">Detail</span>
                                </Link>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
