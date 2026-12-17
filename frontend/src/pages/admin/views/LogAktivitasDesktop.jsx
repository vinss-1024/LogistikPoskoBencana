import AdminLayout from '../../../layouts/AdminLayout';

const TONE_CLS = {
  error: 'bg-light-error-container text-light-on-error-container',
  info: 'bg-info-container text-on-info-container',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
};

export default function LogAktivitasDesktop({ logs = [] }) {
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
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-3 py-3 min-w-36 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Pengguna</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Aktivitas</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Tabel</span>
                    </th>
                    <th scope="col" className="px-3 py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">ID</span>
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
                  {logs.map((log, i) => (
                    <tr key={`${log.id}-${log.waktu}-${i}`} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                      <td className="px-3 py-3.5">
                        <span className="font-label text-label-lg text-light-on-surface">{log.pengguna}</span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${TONE_CLS[log.tone] || TONE_CLS.info}`}>
                          {log.aktivitas}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="font-mono text-mono-sm text-light-on-surface">{log.tabel}</span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="font-mono text-mono-sm text-light-primary tabular-nums">{log.id}</span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="font-body text-body-md text-light-on-surface-variant">{log.keterangan}</span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{log.waktu}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </AdminLayout>
    </>
  );
}
