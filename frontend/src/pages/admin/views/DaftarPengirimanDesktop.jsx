import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import StatusBadge from '../../../components/StatusBadge';

export default function DaftarPengirimanDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
            <span className="font-title text-title-md text-light-on-surface">Daftar Pengiriman</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Daftar Pengiriman & Permintaan Posko</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">Kelola seluruh pengiriman dari gudang serta pantau permintaan bantuan dari posko.</p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <div role="tablist" className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1 gap-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={String(s.tab === 'pengiriman')}
                  onClick={() => s.setTab('pengiriman')}
                  className={
                    s.tab === 'pengiriman'
                      ? 'px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm'
                      : 'px-3 py-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm'
                  }
                >
                  Pengiriman
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={String(s.tab === 'permintaan')}
                  onClick={() => s.setTab('permintaan')}
                  className={
                    s.tab === 'permintaan'
                      ? 'px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center gap-1.5'
                      : 'px-3 py-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm inline-flex items-center gap-1.5'
                  }
                >
                  <span>Permintaan Posko</span>
                  {s.menungguCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-warning-container text-on-warning-container text-[11px] tabular-nums">
                      {s.menungguCount}
                    </span>
                  )}
                </button>
              </div>
              <Link to="/admin/pengiriman/buat" className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
                <span className="font-label text-label-lg">Buat Pengiriman</span>
              </Link>
            </div>
          </div>

          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-md">{s.error}</span>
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

          {s.tab === 'pengiriman' ? (
            <>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="relative flex items-center">
                  <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
                  <input id="search-kode" type="search" placeholder="Cari ID pengiriman, posko, atau pengirim..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.q} onChange={(e) => s.setQ(e.target.value)} />
                </label>
                <select id="filter-posko" aria-label="Filter Posko" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.idPosko} onChange={(e) => s.setIdPosko(e.target.value)}>
                  <option value="">Semua Posko Tujuan</option>
                  {s.poskoOptions.map((p) => (
                    <option key={p.id_posko} value={String(p.id_posko)}>{p.nama_posko}</option>
                  ))}
                </select>
                <select id="filter-status" aria-label="Filter Status" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.status} onChange={(e) => s.setStatus(e.target.value)}>
                  <option value="">Semua Status</option>
                  <option value="direncanakan">direncanakan</option>
                  <option value="dalam_perjalanan">dalam_perjalanan</option>
                  <option value="terkirim">terkirim</option>
                  <option value="dikonfirmasi">dikonfirmasi</option>
                  <option value="ada_selisih">ada_selisih</option>
                  <option value="dibatalkan">dibatalkan</option>
                </select>
              </section>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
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
                          <span className="font-label text-label-sm uppercase">Nama Pengirim</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Tanggal</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Jumlah Item</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Status</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Aksi</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody id="shipment-tbody" className="divide-y divide-light-outline-variant">
                      {s.loading ? (
                        <tr>
                          <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                            Memuat daftar pengiriman...
                          </td>
                        </tr>
                      ) : s.rows.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                            Tidak ada pengiriman yang sesuai dengan pencarian atau filter.
                          </td>
                        </tr>
                      ) : (
                        s.rows.map((p) => (
                          <tr key={p.id_pengiriman} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                            <td className="px-gutter-md py-3.5">
                              <span className="font-mono text-mono-sm text-light-primary">{`#${p.id_pengiriman}`}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <div className="flex flex-col">
                                <span className="font-body text-body-md text-light-on-surface">{p.nama_posko}</span>
                                {p.desa_kecamatan && (
                                  <span className="font-body text-body-sm text-light-on-surface-variant">{p.desa_kecamatan}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-md text-light-on-surface-variant">{p.nama_pengirim}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{p.tanggalLabel}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-md text-light-on-surface tabular-nums">{`${p.jumlah_item} bahan`}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <StatusBadge status={p.status} className="px-2.5 py-1" />
                            </td>
                            <td className="px-gutter-md py-3.5 text-right">
                              <Link to={`/admin/pengiriman/${p.id_pengiriman}`} className="text-light-primary hover:underline">
                                <span className="font-label text-label-lg">Detail</span>
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <select aria-label="Filter Posko Permintaan" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.idPosko} onChange={(e) => s.setIdPosko(e.target.value)}>
                  <option value="">Semua Posko</option>
                  {s.poskoOptions.map((p) => (
                    <option key={p.id_posko} value={String(p.id_posko)}>{p.nama_posko}</option>
                  ))}
                </select>
                <select aria-label="Filter Status Permintaan" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.permStatus} onChange={(e) => s.setPermStatus(e.target.value)}>
                  <option value="">Semua Status Permintaan</option>
                  <option value="menunggu">menunggu</option>
                  <option value="diproses">diproses</option>
                  <option value="terpenuhi">terpenuhi</option>
                  <option value="dibatalkan">dibatalkan</option>
                </select>
              </section>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">ID</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Posko & Pengaju</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Kebutuhan Bahan</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Tanggal</span>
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
                            Memuat daftar permintaan posko...
                          </td>
                        </tr>
                      ) : s.permintaanRows.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                            Belum ada permintaan posko yang sesuai filter.
                          </td>
                        </tr>
                      ) : (
                        s.permintaanRows.map((pp) => (
                          <tr key={pp.id_permintaan} className="hover:bg-light-surface-container-low">
                            <td className="px-gutter-md py-3.5">
                              <span className="font-mono text-mono-sm text-light-primary">{`#REQ-${pp.id_permintaan}`}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <div className="flex flex-col">
                                <span className="font-label text-label-lg text-light-on-surface">{pp.nama_posko}</span>
                                <span className="font-body text-body-sm text-light-on-surface-variant">{`Pengaju: ${pp.nama_pengaju}`}</span>
                              </div>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-body text-body-sm text-light-on-surface">
                                  {(pp.items || []).map((it) => `${it.nama_bahan} (${it.jumlah_diminta} ${it.satuan})`).join(', ') || '—'}
                                </span>
                                {pp.catatan && (
                                  <span className="font-body text-body-sm text-light-on-surface-variant italic">{`"${pp.catatan}"`}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{pp.tanggalLabel}</span>
                            </td>
                            <td className="px-gutter-md py-3.5">
                              <StatusBadge status={pp.status} className="px-2.5 py-1" />
                            </td>
                            <td className="px-gutter-md py-3.5 text-right">
                              {pp.status === 'menunggu' ? (
                                <Link
                                  to="/admin/pengiriman/buat"
                                  state={{ presetPermintaanId: pp.id_permintaan }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container"
                                >
                                  <span className="font-label text-label-sm">Proses Kirim</span>
                                </Link>
                              ) : (
                                <span className="font-body text-body-sm text-light-on-surface-variant">—</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </main>
      </AdminLayout>
    </>
  );
}
