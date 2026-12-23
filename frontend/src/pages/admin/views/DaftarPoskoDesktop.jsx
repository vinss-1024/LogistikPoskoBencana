import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import { googleMapsUrl } from '../../../data/posko';

export default function DaftarPoskoDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
            <span className="font-title text-title-md text-light-on-surface">Daftar Posko</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Daftar Posko Pengungsian</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">Kelola data posko, lokasi koordinat, jumlah pengungsi, dan koordinator penanggung jawab.</p>
            </div>
            <Link to="/admin/posko/baru" className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              <span className="font-label text-label-lg">Tambah Posko</span>
            </Link>
          </div>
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
          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
                <span className="font-body text-body-md">{s.error}</span>
              </div>
              <button type="button" onClick={s.reload} className="px-3 py-1 rounded border border-light-error font-label text-label-sm hover:bg-light-surface-container-lowest">
                Muat Ulang
              </button>
            </div>
          )}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <label className="relative flex items-center md:col-span-2">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
              <input type="search" value={s.q} onChange={(e) => s.setQ(e.target.value)} placeholder="Cari nama posko, desa/kecamatan, atau koordinator..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary" />
            </label>
            <select aria-label="Filter Status Posko" value={s.status} onChange={(e) => s.setStatus(e.target.value)} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface">
              <option value="">Semua Status Posko</option>
              <option value="aktif">aktif</option>
              <option value="ditutup">ditutup</option>
            </select>
          </section>
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Nama Posko</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Alamat & Desa/Kecamatan</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Koordinat Google Maps</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Pengungsi</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Koordinator</span>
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
                      <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Memuat daftar posko...
                      </td>
                    </tr>
                  ) : s.rows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Tidak ada posko yang sesuai dengan pencarian atau filter.
                      </td>
                    </tr>
                  ) : (
                    s.rows.map((p) => {
                      const statusAktif = p.status_posko === 'aktif';
                      return (
                        <tr key={p.id_posko} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                          <td className="px-gutter-md py-3.5">
                            <span className="font-label text-label-lg text-light-on-surface">{p.nama_posko}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-light-on-surface">{p.alamat || '—'}</span>
                              <span className="font-body text-body-sm text-light-on-surface-variant">{p.desa_kecamatan || '—'}</span>
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            {p.latitude !== null && p.longitude !== null ? (
                              <a
                                href={googleMapsUrl(p.latitude, p.longitude)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary hover:bg-light-surface-container transition-colors duration-state-change"
                                title="Buka lokasi di Google Maps"
                              >
                                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">location_on</span>
                                <span className="font-mono text-mono-sm tabular-nums">{`${p.latitude}, ${p.longitude}`}</span>
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>
                              </a>
                            ) : (
                              <span className="font-body text-body-sm text-light-on-surface-variant">—</span>
                            )}
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className="font-body text-body-md text-light-on-surface tabular-nums">{`${p.jumlah_pengungsi} jiwa`}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-light-on-surface">{p.nama_koordinator}</span>
                              {p.no_hp_koordinator && (
                                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{p.no_hp_koordinator}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-label text-label-sm px-2.5 py-1 rounded-full ${statusAktif ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container text-light-on-surface-variant'}`}>
                              {p.status_posko}
                            </span>
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            <Link to={`/admin/posko/${p.id_posko}`} className="text-light-primary hover:underline">
                              <span className="font-label text-label-lg">Detail / Edit</span>
                            </Link>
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
    </>
  );
}
