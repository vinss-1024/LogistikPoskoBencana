import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';

const TONE_CLS = {
  error: 'bg-light-error-container text-light-on-error-container',
  info: 'bg-info-container text-on-info-container',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
};

const TABEL_OPTIONS = [
  'users',
  'posko',
  'kategori_bantuan',
  'bahan_bantuan',
  'stok_gudang',
  'permintaan_posko',
  'pengiriman',
  'bukti_pengiriman',
  'konfirmasi_penerimaan',
];

export default function LogAktivitasMobile({ s }) {
  const { pagination } = s;
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <MenuButton />
            <span className="font-title text-title-md text-light-on-surface truncate">Log Aktivitas</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Log Aktivitas Sistem</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Riwayat perubahan data dan aksi penting pengguna pada setiap tabel database.</p>
          </div>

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
              <input
                type="search"
                value={s.search}
                onChange={(e) => s.setSearch(e.target.value)}
                placeholder="Cari keterangan, pengguna, aksi..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-sm text-light-on-surface"
              />
            </label>
            <select
              aria-label="Filter Tabel"
              value={s.namaTabel}
              onChange={(e) => s.setNamaTabel(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
            >
              <option value="">Semua Tabel</option>
              {TABEL_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </section>

          <section className="flex flex-col gap-2.5">
            {s.loading ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Memuat log aktivitas...
              </div>
            ) : s.logs.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Tidak ada log aktivitas yang sesuai filter.
              </div>
            ) : (
              s.logs.map((log) => (
                <article key={log.id_log} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-lg text-light-on-surface">{log.nama_user}</span>
                    <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${TONE_CLS[log.tone] || TONE_CLS.info}`}>
                      {log.aksi}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{log.keterangan || '—'}</p>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-light-outline-variant">
                    <span className="font-mono text-mono-sm text-light-on-surface">{`${log.nama_tabel} #${log.id_record}`}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{log.waktuLabel}</span>
                  </div>
                </article>
              ))
            )}
          </section>

          {pagination.total > 0 && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {`Hal ${pagination.page}/${Math.max(1, pagination.total_pages)} (${pagination.total})`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => s.setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.total_pages}
                  onClick={() => s.setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </main>
      </AdminMobileLayout>
    </>
  );
}
