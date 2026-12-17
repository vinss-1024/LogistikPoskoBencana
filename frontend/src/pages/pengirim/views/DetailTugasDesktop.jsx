import { Link } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { findBahan } from '../../../data/stok';
import { FOTO_BUKTI_PENGIRIM } from '../../../data/assets';

export default function DetailTugasDesktop({ s, d }) {
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin flex items-center justify-between gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
            </div>
            <span className="font-title text-title-md text-light-on-surface hidden sm:inline">PoskoLogistik</span>
            <div className="h-5 w-px bg-light-outline-variant hidden sm:block"></div>
            <Link to="/pengirim/tugas" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span className="font-body text-body-md">Daftar Tugas</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-mono text-mono-sm text-light-primary">{'#' + d.kode}</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface hidden sm:inline">Budi Santoso (Pengirim)</span>
            <Link to="/login" onClick={() => localStorage.removeItem('posko_auth_session')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </Link>
          </div>
        </header>
        <div className="flex-1 flex flex-col min-w-0 max-w-7xl w-full mx-auto">
          <main className="p-page-margin flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-gutter-sm">
                  <h1 className="font-headline text-headline-lg text-light-on-surface">{`Detail Tugas ${'#' + d.kode}`}</h1>
                  <StatusBadge status={s.status} className="px-2.5 py-1" />
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">{`Tujuan: ${d.posko + ' (' + d.kecamatan + ')'} • Koordinator: ${d.koordinator}`}</p>
              </div>
            </div>
            {s.feedback && (
              <div role="status" className="rounded-md border border-light-secondary bg-light-secondary-container text-light-on-secondary-container px-4 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md">{s.feedback}</span>
                </div>
                <button type="button" aria-label="Tutup notifikasi" onClick={s.clearFeedback} className="p-1 rounded hover:bg-light-surface-container">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            )}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-light-on-surface">Progres Status Pengiriman</h2>
              <StatusStepper status={s.status} times={d.times} size="md" minWidth={540} />
            </section>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="p-gutter-md border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Bahan yang Dibawa</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Kode</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Nama Bahan</span>
                        </th>
                        <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                          <span className="font-label text-label-sm uppercase">Jumlah</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {d.items.map((it) => (
                    <tr key={it.nama}>
                      <td className="px-gutter-md py-3.5">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">{findBahan(it.nama)?.kode || '—'}</span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span className="font-body text-body-md text-light-on-surface">{it.nama}</span>
                      </td>
                      <td className="px-gutter-md py-3.5 text-right">
                        <span className="font-label text-label-lg text-light-on-surface tabular-nums">{it.kirim} {it.unit}</span>
                      </td>
                    </tr>
                  ))}
                    </tbody>
                  </table>
                </div>
              </section>
              <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">Status & Bukti Pengiriman</h2>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">1. Perjalanan Menuju Posko</span>
                    <span className={`font-body text-body-sm ${s.canStart ? 'text-light-on-surface-variant' : 'text-success'}`}>
                      {s.canStart ? 'Belum dimulai. Klik Mulai Perjalanan saat berangkat.' : `Sudah dimulai pada ${d.berangkat || '—'}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!s.canStart}
                    onClick={s.startJourney}
                    className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded ${
                      s.canStart
                        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change'
                        : 'bg-light-surface-container-highest text-light-on-surface-variant border border-light-outline-variant cursor-not-allowed'
                    }`}
                  >
                    <span className="font-label text-label-sm">Mulai Perjalanan</span>
                  </button>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-lg text-light-on-surface">2. Unggah Foto Bukti (Wajib)</span>
                  <div id="upload-box" className="border border-dashed border-light-outline rounded-md p-gutter-md bg-light-surface-container-low flex flex-col items-center text-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-[28px] text-light-primary" aria-hidden="true">add_a_photo</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Minimal 1 foto bukti serah terima di posko diperlukan sebelum menandai terkirim.</span>
                    <button id="simulate-upload-btn" type="button" disabled={s.alreadySent} className="px-3 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-surface-container transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed" onClick={s.upload}>
                      <span className="font-label text-label-sm">{s.uploaded ? 'Foto Bukti Terlampir' : 'Pilih / Ambil Foto Bukti'}</span>
                    </button>
                  </div>
                  {s.uploaded && (
                    <div id="photo-preview" className="flex flex-col gap-1.5">
                      <ProofImage src={FOTO_BUKTI_PENGIRIM} alt="Pratinjau foto bukti pengiriman" className="w-full h-36 object-cover rounded border border-light-outline-variant" />
                      <span className="font-body text-body-sm text-success">1 foto bukti terlampir (bukti_pengiriman_posko.jpg)</span>
                    </div>
                  )}
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Keterangan (Opsional)</span>
                  <textarea rows="2" disabled={s.alreadySent} value={s.keterangan} onChange={(e) => s.setKeterangan(e.target.value)} placeholder="Contoh: Bantuan diterima di posko utama..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary disabled:bg-light-surface-container-low" />
                </label>
                <button id="mark-delivered-btn" type="button" className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed" disabled={!s.canDeliver} onClick={s.askDeliver}>
                  <span className="font-label text-label-lg">
                    {s.status === 'dalam_perjalanan' || s.status === 'direncanakan' ? 'Tandai Terkirim' : 'Sudah Ditandai Terkirim'}
                  </span>
                </button>
              </aside>
            </div>
          </main>
        </div>
      </div>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
