import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';

const TONE_CLS = {
  error: 'bg-light-error-container text-light-on-error-container',
  info: 'bg-info-container text-on-info-container',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
};

export default function LogAktivitasMobile({ logs = [] }) {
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
          <section className="flex flex-col gap-2.5">
            {logs.map((log, i) => (
              <article key={`${log.id}-${log.waktu}-${i}`} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-lg text-light-on-surface">{log.pengguna}</span>
                  <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${TONE_CLS[log.tone] || TONE_CLS.info}`}>
                    {log.aktivitas}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">{log.keterangan}</p>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-light-outline-variant">
                  <span className="font-mono text-mono-sm text-light-on-surface">{`${log.tabel} ${log.id}`}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{log.waktu}</span>
                </div>
              </article>
            ))}
          </section>
        </main>
      </AdminMobileLayout>
    </>
  );
}
