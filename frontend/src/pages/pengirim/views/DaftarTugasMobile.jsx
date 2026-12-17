import { Link } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';

export default function DaftarTugasMobile({ s }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 flex items-center justify-between gap-2 sticky top-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-light-on-surface truncate leading-tight">Daftar Tugas</span>
            <span className="font-body text-body-sm text-light-on-surface-variant truncate leading-tight">Budi Santoso (Pengirim)</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/login"
            onClick={() => localStorage.removeItem('posko_auth_session')}
            aria-label="Keluar"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
            <span className="font-label text-label-sm">Keluar</span>
          </Link>
        </div>
      </header>
      <main className="p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md text-light-on-surface">Tugas Pengiriman Saya</h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">Hanya menampilkan pengiriman yang ditugaskan kepada Budi Santoso.</p>
        </div>
        <section className="grid grid-cols-3 gap-2.5 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Total</span>
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">list_alt</span>
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{s.total}</span>
            <span className="font-body text-body-sm text-light-on-surface-variant">ditugaskan</span>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Belum</span>
              <span className="material-symbols-outlined text-[18px] text-info" aria-hidden="true">schedule</span>
            </div>
            <span className="font-headline text-headline-lg text-info tabular-nums">{s.direncanakan}</span>
            <span className="font-body text-body-sm text-light-on-surface-variant">direncana</span>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Jalan</span>
              <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">local_shipping</span>
            </div>
            <span className="font-headline text-headline-lg text-warning tabular-nums">{s.dalamPerjalanan}</span>
            <span className="font-body text-body-sm text-light-on-surface-variant">berjalan</span>
          </article>
        </section>
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-md text-light-on-surface">Daftar Tugas Terbaru</h2>
          {s.tasks.map((t) => {
            const activeTask = t.status === 'direncanakan' || t.status === 'dalam_perjalanan';
            return (
              <article key={t.kode} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-primary">{`#${t.kode}`}</span>
                  <StatusBadge status={t.status} className="px-2.5 py-0.5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-lg text-light-on-surface">{`${t.posko} (${t.kecamatan})`}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{`Tanggal: ${t.tanggal}`}</span>
                </div>
                {activeTask ? (
                  <Link to={`/pengirim/tugas/${t.kode}`} className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                    <span className="font-label text-label-lg">Buka Tugas</span>
                  </Link>
                ) : (
                  <Link to={`/pengirim/tugas/${t.kode}`} className="w-full inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant text-light-primary hover:bg-light-surface-container">
                    <span className="font-label text-label-lg">Detail</span>
                  </Link>
                )}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
