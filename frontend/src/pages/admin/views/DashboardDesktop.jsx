import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import StatusBadge from '../../../components/StatusBadge';

export default function DashboardDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
            <span className="font-title text-title-md text-light-on-surface">Dashboard Admin</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Ringkasan Distribusi Bantuan</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">Pantau status posko, pengiriman aktif, dan temuan selisih penerimaan.</p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <Link to="/admin/pengiriman" className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change">
                <span className="font-label text-label-lg">Lihat Semua Pengiriman</span>
              </Link>
              <Link to="/admin/pengiriman/buat" className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
                <span className="font-label text-label-lg">Buat Pengiriman</span>
              </Link>
            </div>
          </div>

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

          {s.loading ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex items-center justify-center gap-2 text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[20px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
              <span className="font-body text-body-md">Memuat data dashboard...</span>
            </div>
          ) : (
            <>
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
                <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-label text-label-lg text-light-on-surface-variant">Posko Aktif</h2>
                    <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">location_on</span>
                  </header>
                  <div className="flex items-baseline gap-gutter-sm">
                    <span className="font-display text-display-md text-light-on-surface tabular-nums">{s.poskoAktifCount}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{`${s.totalPengungsiAktif} pengungsi`}</span>
                  </div>
                </article>
                <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-label text-label-lg text-light-on-surface-variant">Belum Terkonfirmasi</h2>
                    <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">pending_actions</span>
                  </header>
                  <div className="flex items-baseline gap-gutter-sm">
                    <span className="font-display text-display-md text-warning tabular-nums">{s.belumTerkonfirmasiCount}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {`${s.permintaanMenungguCount} permintaan menunggu`}
                    </span>
                  </div>
                </article>
                <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-label text-label-lg text-light-on-surface-variant">Item Selisih</h2>
                    <span className="material-symbols-outlined text-[20px] text-light-error" aria-hidden="true">warning</span>
                  </header>
                  <div className="flex items-baseline gap-gutter-sm">
                    <span className="font-display text-display-md text-light-error tabular-nums">{s.selisihCount}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{`${s.totalBahan} jenis bahan`}</span>
                  </div>
                </article>
                <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-label text-label-lg text-light-on-surface-variant">{`Pengiriman (${s.totalPengiriman})`}</h2>
                    <span className="material-symbols-outlined text-[20px] text-info" aria-hidden="true">local_shipping</span>
                  </header>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-info-container text-on-info-container tabular-nums">{`${s.countDirencanakan} direncanakan`}</span>
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums">{`${s.countPerjalanan} perjalanan`}</span>
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-info-container text-on-info-container tabular-nums">{`${s.countTerkirim} terkirim`}</span>
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container tabular-nums">{`${s.countDikonfirmasi} dikonfirmasi`}</span>
                    {s.countAdaSelisih > 0 && (
                      <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container tabular-nums">{`${s.countAdaSelisih} selisih`}</span>
                    )}
                    {s.countDibatalkan > 0 && (
                      <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-light-surface-container-highest text-light-on-surface-variant tabular-nums">{`${s.countDibatalkan} batal`}</span>
                    )}
                  </div>
                </article>
              </section>

              <section className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Pengiriman Terbaru</h2>
                  <Link to="/admin/pengiriman" className="text-light-primary hover:underline">
                    <span className="font-label text-label-lg">Buka Daftar Pengiriman</span>
                  </Link>
                </div>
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
                            <span className="font-label text-label-sm uppercase">Pengirim</span>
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
                        {s.recent.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                              Belum ada data pengiriman.
                            </td>
                          </tr>
                        ) : (
                          s.recent.map((p) => (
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
                </div>
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
                <div className="flex flex-col gap-gutter-lg">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between">
                      <h2 className="font-headline text-headline-md text-light-on-surface">Pengiriman Belum Terkonfirmasi</h2>
                      <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container tabular-nums">{`${s.unconfirmed.length} Pengiriman`}</span>
                    </div>
                    <div className="divide-y divide-light-outline-variant">
                      {s.unconfirmed.length === 0 ? (
                        <p className="py-3 font-body text-body-sm text-light-on-surface-variant">Semua pengiriman yang tiba telah dikonfirmasi.</p>
                      ) : (
                        s.unconfirmed.map((p) => (
                          <div key={p.id_pengiriman} className="py-3 flex items-center justify-between gap-gutter-md">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-title text-title-md text-light-on-surface">{p.nama_posko}</span>
                              <span className="font-body text-body-sm text-light-on-surface-variant">
                                {`Koordinator: ${p.nama_koordinator} • Pengiriman #${p.id_pengiriman} (terkirim, tunggu konfirmasi)`}
                              </span>
                            </div>
                            <Link to={`/admin/pengiriman/${p.id_pengiriman}`} className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0">
                              <span className="font-label text-label-sm">Pantau</span>
                            </Link>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between">
                      <h2 className="font-headline text-headline-md text-light-on-surface">Posko Belum Terlayani</h2>
                      <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-info-container text-on-info-container tabular-nums">{`${s.poskoBelumTerlayani.length} Posko`}</span>
                    </div>
                    <div className="divide-y divide-light-outline-variant">
                      {s.poskoBelumTerlayani.length === 0 ? (
                        <p className="py-3 font-body text-body-sm text-light-on-surface-variant">Seluruh posko aktif sudah memiliki jadwal/riwayat pengiriman.</p>
                      ) : (
                        s.poskoBelumTerlayani.map((p) => (
                          <div key={p.id_posko} className="py-3 flex items-center justify-between gap-gutter-md">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-title text-title-md text-light-on-surface">{p.nama_posko}</span>
                              <span className="font-body text-body-sm text-light-on-surface-variant">
                                {`${p.desa_kecamatan || '—'} • ${p.jumlah_pengungsi} pengungsi • Koord: ${p.nama_koordinator}`}
                              </span>
                            </div>
                            <Link to="/admin/pengiriman/buat" state={{ presetPoskoId: p.id_posko }} className="px-3 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-surface-container shrink-0">
                              <span className="font-label text-label-sm">Kirim Bantuan</span>
                            </Link>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Item Selisih</h2>
                    <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container tabular-nums">{`${s.selisihItems.length} Temuan`}</span>
                  </div>
                  {s.selisihItems.length === 0 ? (
                    <p className="font-body text-body-sm text-light-on-surface-variant">Tidak ada temuan selisih penerimaan.</p>
                  ) : (
                    s.selisihItems.map((it) => (
                      <div key={it.id_detail_konfirmasi} className="rounded border border-light-error bg-light-error-container p-gutter-md flex flex-col gap-gutter-sm">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <div className="flex items-center gap-gutter-sm">
                            <span className="font-mono text-mono-sm text-light-on-error-container">{`#${it.id_pengiriman}`}</span>
                            <span className="font-title text-title-md text-light-on-error-container">{`${it.nama_posko} — ${it.nama_bahan}`}</span>
                          </div>
                          <span className="font-label text-label-sm text-light-on-error-container tabular-nums">{`Selisih: -${it.selisih} ${it.satuan}`}</span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-error-container">
                          {`Dikirim ${it.jumlah_dikirim} ${it.satuan}, diterima ${it.jumlah_diterima} ${it.satuan}. Catatan Koordinator (${it.nama_koordinator}): "${it.catatan_selisih || '—'}"`}
                        </p>
                        <div className="flex justify-end">
                          <Link to={`/admin/pengiriman/${it.id_pengiriman}`} className="text-light-on-error-container underline">
                            <span className="font-label text-label-sm">{`Lihat Detail Pengiriman #${it.id_pengiriman}`}</span>
                          </Link>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          )}
        </main>
      </AdminLayout>
    </>
  );
}
