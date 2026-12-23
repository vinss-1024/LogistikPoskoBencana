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
            <h1 className="font-headline text-headline-md text-light-on-surface">Pengiriman & Permintaan</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Kelola pengiriman gudang dan pantau permintaan dari posko.</p>
          </div>
          <Link to="/admin/pengiriman/buat" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span className="font-label text-label-lg">Buat Pengiriman</span>
          </Link>

          <div role="tablist" className="grid grid-cols-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1 gap-1">
            <button
              type="button"
              role="tab"
              aria-selected={String(s.tab === 'pengiriman')}
              onClick={() => s.setTab('pengiriman')}
              className={
                s.tab === 'pengiriman'
                  ? 'px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm'
                  : 'px-3 py-2 rounded text-light-on-surface-variant font-label text-label-sm'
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
                  ? 'px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center justify-center gap-1'
                  : 'px-3 py-2 rounded text-light-on-surface-variant font-label text-label-sm inline-flex items-center justify-center gap-1'
              }
            >
              <span>Permintaan</span>
              {s.menungguCount > 0 && (
                <span className="px-1.5 rounded-full bg-warning-container text-on-warning-container text-[11px] tabular-nums">
                  {s.menungguCount}
                </span>
              )}
            </button>
          </div>

          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-sm">{s.error}</span>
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

          {s.tab === 'pengiriman' ? (
            <>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2.5">
                <label className="relative flex items-center">
                  <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
                  <input id="search-kode" type="search" placeholder="Cari ID, posko, atau pengirim..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.q} onChange={(e) => s.setQ(e.target.value)} />
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <select id="filter-posko" aria-label="Filter Posko" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 text-body-sm text-light-on-surface" value={s.idPosko} onChange={(e) => s.setIdPosko(e.target.value)}>
                    <option value="">Semua Posko</option>
                    {s.poskoOptions.map((p) => (
                      <option key={p.id_posko} value={String(p.id_posko)}>{p.nama_posko}</option>
                    ))}
                  </select>
                  <select id="filter-status" aria-label="Filter Status" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 text-body-sm text-light-on-surface" value={s.status} onChange={(e) => s.setStatus(e.target.value)}>
                    <option value="">Semua Status</option>
                    <option value="direncanakan">direncanakan</option>
                    <option value="dalam_perjalanan">dalam_perjalanan</option>
                    <option value="terkirim">terkirim</option>
                    <option value="dikonfirmasi">dikonfirmasi</option>
                    <option value="ada_selisih">ada_selisih</option>
                    <option value="dibatalkan">dibatalkan</option>
                  </select>
                </div>
              </section>
              <section id="shipment-list" className="flex flex-col gap-2.5">
                {s.loading ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                    Memuat daftar pengiriman...
                  </div>
                ) : s.rows.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                    Tidak ada pengiriman yang sesuai dengan pencarian atau filter.
                  </div>
                ) : (
                  s.rows.map((p) => (
                    <article key={p.id_pengiriman} className="shipment-card bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-light-primary">{`#${p.id_pengiriman}`}</span>
                        <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div className="flex flex-col gap-0.5">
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
              </section>
            </>
          ) : (
            <section className="flex flex-col gap-2.5">
              {s.loading ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                  Memuat daftar permintaan...
                </div>
              ) : s.permintaanRows.length === 0 ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                  Belum ada permintaan posko.
                </div>
              ) : (
                s.permintaanRows.map((pp) => (
                  <article key={pp.id_permintaan} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-light-primary">{`#REQ-${pp.id_permintaan}`}</span>
                      <StatusBadge status={pp.status} className="px-2.5 py-0.5" />
                    </div>
                    <span className="font-label text-label-lg text-light-on-surface">{pp.nama_posko}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {(pp.items || []).map((it) => `${it.nama_bahan} (${it.jumlah_diminta} ${it.satuan})`).join(', ') || '—'}
                    </span>
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-light-outline-variant">
                      <span className="font-body text-body-sm text-light-on-surface-variant">{`${pp.nama_pengaju} • ${pp.tanggalLabel}`}</span>
                      {pp.status === 'menunggu' && (
                        <Link
                          to="/admin/pengiriman/buat"
                          state={{ presetPermintaanId: pp.id_permintaan }}
                          className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                        >
                          Proses Kirim
                        </Link>
                      )}
                    </div>
                  </article>
                ))
              )}
            </section>
          )}
        </main>
      </AdminMobileLayout>
    </>
  );
}
