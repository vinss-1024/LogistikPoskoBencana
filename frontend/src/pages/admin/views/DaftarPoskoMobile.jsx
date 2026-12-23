import { Link } from 'react-router-dom';
import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';
import { googleMapsUrl } from '../../../data/posko';

export default function DaftarPoskoMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <MenuButton />
            <span className="font-title text-title-md text-light-on-surface truncate">Daftar Posko</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Daftar Posko Pengungsian</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Kelola data posko, lokasi koordinat, jumlah pengungsi, dan koordinator penanggung jawab.</p>
          </div>
          <Link to="/admin/posko/baru" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span className="font-label text-label-lg">Tambah Posko</span>
          </Link>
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
          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-sm">{s.error}</span>
              <button type="button" onClick={s.reload} className="px-2.5 py-1 rounded border border-light-error font-label text-label-sm shrink-0">
                Ulangi
              </button>
            </div>
          )}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2.5">
            <label className="relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
              <input type="search" value={s.q} onChange={(e) => s.setQ(e.target.value)} placeholder="Cari nama posko, desa/kecamatan, koordinator..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary" />
            </label>
            <select aria-label="Filter Status Posko" value={s.status} onChange={(e) => s.setStatus(e.target.value)} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface">
              <option value="">Semua Status Posko</option>
              <option value="aktif">aktif</option>
              <option value="ditutup">ditutup</option>
            </select>
          </section>
          <section className="flex flex-col gap-2.5">
            {s.loading ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Memuat daftar posko...
              </div>
            ) : s.rows.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Tidak ada posko yang sesuai dengan pencarian atau filter.
              </div>
            ) : (
              s.rows.map((p) => {
                const statusAktif = p.status_posko === 'aktif';
                return (
                  <article key={p.id_posko} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-md text-light-on-surface">{p.nama_posko}</span>
                      <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${statusAktif ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container text-light-on-surface-variant'}`}>
                        {p.status_posko}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-body text-body-md text-light-on-surface">{p.alamat || '—'}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{p.desa_kecamatan || '—'}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant">
                      <div className="flex flex-col">
                        <span className="font-body text-body-sm text-light-on-surface-variant">Koordinator</span>
                        <span className="font-label text-label-sm text-light-on-surface">{p.nama_koordinator}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-body text-body-sm text-light-on-surface-variant">Pengungsi</span>
                        <span className="font-label text-label-sm text-light-on-surface tabular-nums">{`${p.jumlah_pengungsi} jiwa`}</span>
                      </div>
                      <div className="col-span-2 flex items-center justify-between gap-2 pt-1">
                        {p.latitude !== null && p.longitude !== null ? (
                          <a
                            href={googleMapsUrl(p.latitude, p.longitude)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary hover:bg-light-surface-container min-w-0"
                          >
                            <span className="material-symbols-outlined text-[15px] shrink-0" aria-hidden="true">location_on</span>
                            <span className="font-mono text-mono-sm tabular-nums truncate">{`${p.latitude}, ${p.longitude}`}</span>
                            <span className="material-symbols-outlined text-[14px] shrink-0" aria-hidden="true">open_in_new</span>
                          </a>
                        ) : (
                          <span className="font-body text-body-sm text-light-on-surface-variant">—</span>
                        )}
                        <Link to={`/admin/posko/${p.id_posko}`} className="text-light-primary hover:underline shrink-0">
                          <span className="font-label text-label-lg">Detail / Edit</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </main>
      </AdminMobileLayout>
    </>
  );
}
