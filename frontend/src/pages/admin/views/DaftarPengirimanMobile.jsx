import { Link } from 'react-router-dom';
import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';
import StatusBadge from '../../../components/StatusBadge';

export default function DaftarPengirimanMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
        <MenuButton />
        <span className="font-title text-title-md text-light-on-surface truncate">Daftar Pengiriman</span>
          </>
        }
      >
      <main className="p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md text-light-on-surface">Daftar Pengiriman Bantuan</h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">Kelola seluruh pengiriman dari gudang ke posko tujuan.</p>
        </div>
        <Link to="/admin/pengiriman/buat" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          <span className="font-label text-label-lg">Buat Pengiriman</span>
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
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2.5">
          <label className="relative flex items-center">
            <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
            <input id="search-kode" type="search" placeholder="Cari kode pengiriman (contoh: #P001)..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.q} onChange={(e) => s.setQ(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <select id="filter-posko" aria-label="Filter Posko" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 text-body-sm text-light-on-surface" value={s.posko} onChange={(e) => s.setPosko(e.target.value)}>
              <option value="">Semua Posko</option>
              {s.poskoOptions.map((nama) => (
                <option key={nama} value={nama}>{nama}</option>
              ))}
            </select>
            <select id="filter-status" aria-label="Filter Status" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 text-body-sm text-light-on-surface" value={s.status} onChange={(e) => s.setStatus(e.target.value)}>
              <option value="">Semua Status</option>
              <option value="direncanakan">direncanakan</option>
              <option value="dalam_perjalanan">dalam_perjalanan</option>
              <option value="terkirim">terkirim</option>
              <option value="dikonfirmasi">dikonfirmasi</option>
              <option value="ada_selisih">ada_selisih</option>
            </select>
          </div>
        </section>
        <section id="shipment-list" className="flex flex-col gap-2.5">
          {s.rows.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
              Tidak ada pengiriman yang sesuai dengan pencarian atau filter.
            </div>
          ) : (
            s.rows.map((p) => (
              <article key={p.kode} className="shipment-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-primary">{'#' + p.kode}</span>
                  <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-lg text-light-on-surface">{p.posko}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{`${p.pengirim} • ${p.tanggal} • ${p.ringkasBahan ?? p.items.length} bahan`}</span>
                  </div>
                  <Link to={`/admin/pengiriman/${p.kode}`} className="text-light-primary hover:underline shrink-0">
                    <span className="font-label text-label-lg">Detail</span>
                  </Link>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
      </AdminMobileLayout>

    </>
  );
}
