import { Link } from 'react-router-dom';
import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';
import StatusBadge from '../../../components/StatusBadge';

export default function DashboardMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <MenuButton />
            <span className="font-title text-title-md text-light-on-surface truncate">Dashboard Admin</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Ringkasan Distribusi Bantuan</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Pantau status posko, pengiriman aktif, dan temuan selisih penerimaan.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/admin/pengiriman/buat" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              <span className="font-label text-label-lg">Buat Pengiriman</span>
            </Link>
            <Link to="/admin/pengiriman" className="w-full inline-flex items-center justify-center px-4 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container">
              <span className="font-label text-label-lg">Lihat Semua Pengiriman</span>
            </Link>
          </div>

          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-sm">{s.error}</span>
              <button type="button" onClick={s.reload} className="px-2.5 py-1 rounded border border-light-error font-label text-label-sm shrink-0">
                Ulangi
              </button>
            </div>
          )}

          {s.loading ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-center justify-center gap-2 text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
              <span className="font-body text-body-sm">Memuat data dashboard...</span>
            </div>
          ) : (
            <>
              <section className="grid grid-cols-2 gap-3 items-stretch">
                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <h2 className="font-label text-label-sm text-light-on-surface-variant">Posko Aktif</h2>
                    <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">location_on</span>
                  </div>
                  <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{s.poskoAktifCount}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{`${s.totalPengungsiAktif} pengungsi`}</span>
                </article>
                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <h2 className="font-label text-label-sm text-light-on-surface-variant">Belum Konfirmasi</h2>
                    <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">pending_actions</span>
                  </div>
                  <span className="font-headline text-headline-lg text-warning tabular-nums">{s.belumTerkonfirmasiCount}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{`${s.permintaanMenungguCount} permintaan`}</span>
                </article>
                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <h2 className="font-label text-label-sm text-light-on-surface-variant">Item Selisih</h2>
                    <span className="material-symbols-outlined text-[18px] text-light-error" aria-hidden="true">warning</span>
                  </div>
                  <span className="font-headline text-headline-lg text-light-error tabular-nums">{s.selisihCount}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">item bermasalah</span>
                </article>
                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <h2 className="font-label text-label-sm text-light-on-surface-variant">{`Kirim (${s.totalPengiriman})`}</h2>
                    <span className="material-symbols-outlined text-[18px] text-info" aria-hidden="true">local_shipping</span>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    <span className="font-label text-label-sm px-1.5 py-0.5 rounded-full bg-info-container text-on-info-container tabular-nums">{`${s.countDirencanakan} rencana`}</span>
                    <span className="font-label text-label-sm px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums">{`${s.countPerjalanan} jalan`}</span>
                    <span className="font-label text-label-sm px-1.5 py-0.5 rounded-full bg-success-container text-on-success-container tabular-nums">{`${s.countDikonfirmasi} konfirm`}</span>
                  </div>
                </article>
              </section>

              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">Pengiriman Terbaru</h2>
                  <Link to="/admin/pengiriman" className="text-light-primary hover:underline">
                    <span className="font-label text-label-sm">Buka Daftar</span>
                  </Link>
                </div>
                <div className="flex flex-col gap-2.5">
                  {s.recent.length === 0 ? (
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 text-center font-body text-body-sm text-light-on-surface-variant">
                      Belum ada data pengiriman.
                    </div>
                  ) : (
                    s.recent.map((p) => (
                      <article key={p.id_pengiriman} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-sm text-light-primary">{`#${p.id_pengiriman}`}</span>
                          <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-col">
                            <span className="font-label text-label-lg text-light-on-surface">{p.nama_posko}</span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">{`${p.nama_pengirim} • ${p.tanggalLabel} • ${p.jumlah_item} bahan`}</span>
                          </div>
                          <Link to={`/admin/pengiriman/${p.id_pengiriman}`} className="text-light-primary hover:underline shrink-0">
                            <span className="font-label text-label-lg">Detail</span>
                          </Link>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">Pengiriman Belum Terkonfirmasi</h2>
                  <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums shrink-0">{`${s.unconfirmed.length}`}</span>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {s.unconfirmed.length === 0 ? (
                    <p className="py-2 font-body text-body-sm text-light-on-surface-variant">Semua pengiriman telah dikonfirmasi.</p>
                  ) : (
                    s.unconfirmed.map((p) => (
                      <div key={p.id_pengiriman} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-label text-label-lg text-light-on-surface">{p.nama_posko}</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">{`Koord: ${p.nama_koordinator} • #${p.id_pengiriman}`}</span>
                        </div>
                        <Link to={`/admin/pengiriman/${p.id_pengiriman}`} className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0">
                          <span className="font-label text-label-sm">Pantau</span>
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">Posko Belum Terlayani</h2>
                  <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container tabular-nums shrink-0">{`${s.poskoBelumTerlayani.length} Posko`}</span>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {s.poskoBelumTerlayani.length === 0 ? (
                    <p className="py-2 font-body text-body-sm text-light-on-surface-variant">Semua posko aktif sudah terlayani.</p>
                  ) : (
                    s.poskoBelumTerlayani.map((p) => (
                      <div key={p.id_posko} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-label text-label-lg text-light-on-surface">{p.nama_posko}</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">{`${p.jumlah_pengungsi} pengungsi • Koord: ${p.nama_koordinator}`}</span>
                        </div>
                        <Link to="/admin/pengiriman/buat" state={{ presetPoskoId: p.id_posko }} className="px-3 py-1.5 rounded border border-light-primary text-light-primary shrink-0">
                          <span className="font-label text-label-sm">Kirim</span>
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">Daftar Item Selisih</h2>
                  <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container tabular-nums shrink-0">{`${s.selisihItems.length} Temuan`}</span>
                </div>
                {s.selisihItems.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">Tidak ada temuan selisih penerimaan.</p>
                ) : (
                  s.selisihItems.map((it) => (
                    <div key={it.id_detail_konfirmasi} className="rounded border border-light-error bg-light-error-container p-3.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-lg text-light-on-error-container">{`#${it.id_pengiriman} • ${it.nama_posko}`}</span>
                        <span className="font-label text-label-sm text-light-on-error-container tabular-nums">{`Selisih: -${it.selisih} ${it.satuan}`}</span>
                      </div>
                      <span className="font-label text-label-sm text-light-on-error-container">{it.nama_bahan}</span>
                      <p className="font-body text-body-sm text-light-on-error-container">
                        {`Dikirim ${it.jumlah_dikirim} ${it.satuan}, diterima ${it.jumlah_diterima} ${it.satuan}. Catatan Koordinator (${it.nama_koordinator}): "${it.catatan_selisih || '—'}"`}
                      </p>
                      <Link to={`/admin/pengiriman/${it.id_pengiriman}`} className="text-light-on-error-container underline">
                        <span className="font-label text-label-sm">{`Lihat Detail Pengiriman #${it.id_pengiriman}`}</span>
                      </Link>
                    </div>
                  ))
                )}
              </section>
            </>
          )}
        </main>
      </AdminMobileLayout>
    </>
  );
}
