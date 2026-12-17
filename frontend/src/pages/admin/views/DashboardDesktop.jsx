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
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Posko Aktif</h2>
                <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">location_on</span>
              </header>
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-display-md text-light-on-surface tabular-nums">{s.poskoAktifCount}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">posko terdaftar</span>
              </div>
            </article>
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Belum Terkonfirmasi</h2>
                <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">pending_actions</span>
              </header>
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-display-md text-warning tabular-nums">{s.unconfirmed.length}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">posko menunggu</span>
              </div>
            </article>
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Item Selisih</h2>
                <span className="material-symbols-outlined text-[20px] text-light-error" aria-hidden="true">warning</span>
              </header>
              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-display-md text-light-error tabular-nums">{s.selisihCount}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">pengiriman bermasalah</span>
              </div>
            </article>
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-label text-label-lg text-light-on-surface-variant">Pengiriman per Status</h2>
                <span className="material-symbols-outlined text-[20px] text-info" aria-hidden="true">local_shipping</span>
              </header>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-info-container text-on-info-container tabular-nums">{`${s.countDirencanakan} direncanakan`}</span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums">{`${s.countPerjalanan} perjalanan`}</span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container tabular-nums">{`${s.countDikonfirmasi} dikonfirmasi`}</span>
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
                        <span className="font-label text-label-sm uppercase">Kode</span>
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
                        <span className="font-label text-label-sm uppercase">Status</span>
                      </th>
                      <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                        <span className="font-label text-label-sm uppercase">Aksi</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {s.recent.map((p) => (
                      <tr key={p.kode} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                        <td className="px-gutter-md py-3.5">
                          <span className="font-mono text-mono-sm text-light-primary">{`#${p.kode}`}</span>
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span className="font-body text-body-md text-light-on-surface">{p.posko}</span>
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span className="font-body text-body-md text-light-on-surface-variant">{p.pengirim}</span>
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{p.tanggal}</span>
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <StatusBadge status={p.status} className="px-2.5 py-1" />
                        </td>
                        <td className="px-gutter-md py-3.5 text-right">
                          <Link to={`/admin/pengiriman/${p.kode}`} className="text-light-primary hover:underline">
                            <span className="font-label text-label-lg">Detail</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">Posko Belum Terkonfirmasi</h2>
                <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container tabular-nums">{`${s.unconfirmed.length} Posko`}</span>
              </div>
              <div className="divide-y divide-light-outline-variant">
                {s.unconfirmed.length === 0 ? (
                  <p className="py-3 font-body text-body-sm text-light-on-surface-variant">Semua pengiriman telah dikonfirmasi.</p>
                ) : (
                  s.unconfirmed.map((p) => (
                    <div key={p.kode} className="py-3 flex items-center justify-between gap-gutter-md">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-title-md text-light-on-surface">{p.posko}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {`Koordinator: ${p.koordinator} • Pengiriman #${p.kode} (${p.status === 'terkirim' ? 'terkirim, tunggu konfirmasi' : p.status})`}
                        </span>
                      </div>
                      <Link to={`/admin/pengiriman/${p.kode}`} className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0">
                        <span className="font-label text-label-sm">Pantau</span>
                      </Link>
                    </div>
                  ))
                )}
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
                  <div key={`${it.kode}-${it.bahan}`} className="rounded border border-light-error bg-light-error-container p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-error-container">{`#${it.kode}`}</span>
                        <span className="font-title text-title-md text-light-on-error-container">{`${it.posko} — ${it.bahan}`}</span>
                      </div>
                      <span className="font-label text-label-sm text-light-on-error-container tabular-nums">{`Selisih: ${it.diff > 0 ? `+${it.diff}` : it.diff} ${it.unit}`}</span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-error-container">
                      {`Dikirim ${it.kirim} ${it.unit}, diterima ${it.terima} ${it.unit}. Catatan Koordinator (${it.koordinator}): "${it.catatan}"`}
                    </p>
                    <div className="flex justify-end">
                      <Link to={`/admin/pengiriman/${it.kode}`} className="text-light-on-error-container underline">
                        <span className="font-label text-label-sm">{`Lihat Detail Pengiriman #${it.kode}`}</span>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      </AdminLayout>
    </>
  );
}
