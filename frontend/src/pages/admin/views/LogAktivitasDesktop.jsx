import AdminLayout from '../../../layouts/AdminLayout';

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

export default function LogAktivitasDesktop({ s }) {
  const { pagination } = s;
  return (
    <>
      <AdminLayout
        left={
          <>
            <span className="font-title text-title-md text-light-on-surface">Log Aktivitas</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Log Aktivitas Sistem</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">Riwayat perubahan data dan aksi penting pengguna pada setiap tabel database.</p>
          </div>

          {s.error && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-md">{s.error}</span>
              <button type="button" onClick={s.reload} className="px-3 py-1 rounded border border-light-error font-label text-label-sm">
                Muat Ulang
              </button>
            </div>
          )}

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <label className="relative flex items-center md:col-span-2">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                value={s.search}
                onChange={(e) => s.setSearch(e.target.value)}
                placeholder="Cari keterangan, nama pengguna, aksi, atau tabel..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <select
              aria-label="Filter Tabel"
              value={s.namaTabel}
              onChange={(e) => s.setNamaTabel(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface"
            >
              <option value="">Semua Tabel</option>
              {TABEL_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-3 py-3 min-w-36 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Pengguna</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Aksi</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Tabel</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">ID Record</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Keterangan</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Waktu</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {s.loading ? (
                    <tr>
                      <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Memuat log aktivitas...
                      </td>
                    </tr>
                  ) : s.logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Tidak ada log aktivitas yang sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    s.logs.map((log) => (
                      <tr key={log.id_log} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                        <td className="px-3 py-3.5">
                          <div className="flex flex-col">
                            <span className="font-label text-label-lg text-light-on-surface">{log.nama_user}</span>
                            <span className="font-body text-[11px] text-light-on-surface-variant">{log.nama_role}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${TONE_CLS[log.tone] || TONE_CLS.info}`}>
                            {log.aksi}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="font-mono text-mono-sm text-light-on-surface">{log.nama_tabel}</span>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="font-mono text-mono-sm text-light-primary tabular-nums">{`#${log.id_record}`}</span>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="font-body text-body-md text-light-on-surface-variant">{log.keterangan || '—'}</span>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{log.waktuLabel}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {pagination.total > 0 && (
              <div className="px-gutter-md py-3 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {`Halaman ${pagination.page} dari ${Math.max(1, pagination.total_pages)} • Total ${pagination.total} log`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => s.setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.total_pages}
                    onClick={() => s.setPage((p) => p + 1)}
                    className="px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      </AdminLayout>
    </>
  );
}
