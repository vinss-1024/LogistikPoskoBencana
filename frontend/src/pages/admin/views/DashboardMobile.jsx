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
          <section className="grid grid-cols-2 gap-3 items-stretch">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-1">
                <h2 className="font-label text-label-sm text-light-on-surface-variant">Posko Aktif</h2>
                <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">location_on</span>
              </div>
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{s.poskoAktifCount}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">posko terdaftar</span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-1">
                <h2 className="font-label text-label-sm text-light-on-surface-variant">Belum Konfirmasi</h2>
                <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">pending_actions</span>
              </div>
              <span className="font-headline text-headline-lg text-warning tabular-nums">{s.unconfirmed.length}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">posko menunggu</span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-1">
                <h2 className="font-label text-label-sm text-light-on-surface-variant">Item Selisih</h2>
                <span className="material-symbols-outlined text-[18px] text-light-error" aria-hidden="true">warning</span>
              </div>
              <span className="font-headline text-headline-lg text-light-error tabular-nums">{s.selisihCount}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">bermasalah</span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-1">
                <h2 className="font-label text-label-sm text-light-on-surface-variant">Status Kirim</h2>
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
              {s.recent.map((p) => (
                <article key={p.kode} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-primary">{`#${p.kode}`}</span>
                    <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-label text-label-lg text-light-on-surface">{p.posko}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{`${p.pengirim} • ${p.tanggal}`}</span>
                    </div>
                    <Link to={`/admin/pengiriman/${p.kode}`} className="text-light-primary hover:underline shrink-0">
                      <span className="font-label text-label-lg">Detail</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">Posko Belum Terkonfirmasi</h2>
              <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums shrink-0">{`${s.unconfirmed.length} Posko`}</span>
            </div>
            <div className="divide-y divide-light-outline-variant">
              {s.unconfirmed.length === 0 ? (
                <p className="py-2 font-body text-body-sm text-light-on-surface-variant">Semua pengiriman telah dikonfirmasi.</p>
              ) : (
                s.unconfirmed.map((p) => (
                  <div key={p.kode} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-label-lg text-light-on-surface">{p.posko}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{`Koordinator: ${p.koordinator} • #${p.kode} (${p.status})`}</span>
                    </div>
                    <Link to={`/admin/pengiriman/${p.kode}`} className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0">
                      <span className="font-label text-label-sm">Pantau</span>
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
                <div key={`${it.kode}-${it.bahan}`} className="rounded border border-light-error bg-light-error-container p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-lg text-light-on-error-container">{`#${it.kode} • ${it.posko}`}</span>
                    <span className="font-label text-label-sm text-light-on-error-container tabular-nums">{`Selisih: ${it.diff > 0 ? `+${it.diff}` : it.diff} ${it.unit}`}</span>
                  </div>
                  <span className="font-label text-label-sm text-light-on-error-container">{it.bahan}</span>
                  <p className="font-body text-body-sm text-light-on-error-container">
                    {`Dikirim ${it.kirim} ${it.unit}, diterima ${it.terima} ${it.unit}. Catatan Koordinator (${it.koordinator}): "${it.catatan}"`}
                  </p>
                  <Link to={`/admin/pengiriman/${it.kode}`} className="text-light-on-error-container underline">
                    <span className="font-label text-label-sm">{`Lihat Detail Pengiriman #${it.kode}`}</span>
                  </Link>
                </div>
              ))
            )}
          </section>
        </main>
      </AdminMobileLayout>
    </>
  );
}
