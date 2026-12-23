import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { useAuth } from '../../../context/AuthContext';

export default function DetailTugasMobile({ s, d }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div className="min-h-screen flex flex-col">
        <header className="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <Link to="/pengirim/tugas" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
              <span className="font-body text-body-md">Daftar Tugas</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-mono text-mono-sm text-light-primary">{`#${s.id}`}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={handleLogout} aria-label="Keluar" className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </button>
          </div>
        </header>

        <main className="p-4 flex flex-col gap-4">
          {s.loadError ? (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex flex-col gap-2">
              <span className="font-body text-body-sm">{s.loadError}</span>
              <button type="button" onClick={s.reload} className="self-start px-3 py-1 rounded border border-light-error font-label text-label-sm">
                Muat Ulang
              </button>
            </div>
          ) : s.loading || !d ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
              Memuat detail tugas...
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-headline-md text-light-on-surface">{`Detail Tugas #${d.id_pengiriman}`}</h1>
                  <StatusBadge status={s.status} className="px-2.5 py-0.5" />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {`Tujuan: ${d.nama_posko}${d.desa_kecamatan ? ` (${d.desa_kecamatan})` : ''} • Koord: ${d.nama_koordinator}`}
                </p>
              </div>

              {s.actionError && (
                <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 text-body-sm">
                  {s.actionError}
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

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-light-on-surface">Progres Status Pengiriman</h2>
                <StatusStepper status={s.status} times={d.times} size="sm" minWidth={440} pendingText="Menunggu" />
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-light-outline-variant">
                  <h2 className="font-title text-title-md text-light-on-surface">Daftar Bahan yang Dibawa</h2>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {d.items.map((it) => (
                    <div key={it.id_detail_pengiriman} className="px-4 py-3 flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-light-on-surface">{it.nama_bahan}</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">{`#${it.id_bahan}`}</span>
                      </div>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">{`${it.jumlah_dikirim} ${it.satuan}`}</span>
                    </div>
                  ))}
                </div>
              </section>

              <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-4">
                <h2 className="font-title text-title-md text-light-on-surface">Status & Bukti Pengiriman</h2>

                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5">
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">1. Perjalanan Menuju Posko</span>
                    <span className={`font-body text-body-sm ${s.status === 'direncanakan' ? 'text-light-on-surface-variant' : 'text-success'}`}>
                      {s.status === 'direncanakan'
                        ? 'Belum dimulai. Klik Mulai Perjalanan saat berangkat.'
                        : `Berangkat: ${d.berangkatLabel}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!s.canStart}
                    onClick={s.startJourney}
                    className={`w-full px-3 py-2 rounded ${
                      s.canStart
                        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change'
                        : 'bg-light-surface-container-highest text-light-on-surface-variant border border-light-outline-variant cursor-not-allowed'
                    }`}
                  >
                    <span className="font-label text-label-sm">{s.starting ? 'Memproses...' : 'Mulai Perjalanan'}</span>
                  </button>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-lg text-light-on-surface">2. Unggah Foto Bukti (Wajib)</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">{`${s.buktiCount} tersimpan`}</span>
                  </div>

                  {s.status === 'dalam_perjalanan' && (
                    <div id="upload-box" className="border border-dashed border-light-outline rounded-md p-3.5 bg-light-surface-container-low flex flex-col gap-3">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={!s.canUpload}
                        onChange={s.handleFileChange}
                        className="w-full text-body-sm text-light-on-surface file:mr-2 file:py-1.5 file:px-3 file:rounded file:border file:border-light-primary file:bg-light-surface-container-lowest file:text-light-primary file:font-label file:text-label-sm"
                      />
                      {s.selectedFiles.length > 0 && (
                        <span className="font-body text-body-sm text-light-primary">
                          {`${s.selectedFiles.length} foto dipilih`}
                        </span>
                      )}

                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-light-on-surface">GPS (Opsional)</span>
                          <button
                            type="button"
                            disabled={s.gpsLoading}
                            onClick={s.captureGps}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm"
                          >
                            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">my_location</span>
                            <span>{s.gpsLoading ? 'Mengambil...' : 'Ambil GPS'}</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Latitude"
                            value={s.latitude}
                            onChange={(e) => s.setLatitude(e.target.value)}
                            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-sm"
                          />
                          <input
                            type="text"
                            placeholder="Longitude"
                            value={s.longitude}
                            onChange={(e) => s.setLongitude(e.target.value)}
                            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-sm"
                          />
                        </div>
                        {s.gpsMessage && (
                          <span className="font-body text-[12px] text-light-on-surface-variant">{s.gpsMessage}</span>
                        )}
                      </div>

                      <textarea
                        rows="2"
                        value={s.keterangan}
                        onChange={(e) => s.setKeterangan(e.target.value)}
                        placeholder="Keterangan foto (opsional)..."
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                      />

                      <button
                        type="button"
                        disabled={!s.canUpload || s.selectedFiles.length === 0}
                        onClick={s.uploadBukti}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-secondary text-light-on-secondary disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cloud_upload</span>
                        <span className="font-label text-label-sm">{s.uploading ? 'Mengunggah...' : 'Unggah Foto Bukti'}</span>
                      </button>
                    </div>
                  )}

                  {d.bukti.length > 0 && (
                    <div id="photo-preview" className="flex flex-col gap-2">
                      {d.bukti.map((b, idx) => (
                        <div key={b.id_bukti} className="rounded border border-light-outline-variant p-2 flex flex-col gap-1 bg-light-surface-container-low">
                          <a href={b.urlFoto} target="_blank" rel="noopener noreferrer">
                            <ProofImage src={b.urlFoto} alt={`Foto bukti #${idx + 1}`} className="w-full h-40 object-cover rounded border border-light-outline-variant" />
                          </a>
                          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">{`${b.waktuLabel} • ${b.latlng}`}</span>
                          {b.keterangan && <span className="font-body text-body-sm text-light-on-surface">{`"${b.keterangan}"`}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  id="mark-delivered-btn"
                  type="button"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed"
                  disabled={!s.canDeliver}
                  onClick={s.askDeliver}
                >
                  <span className="font-label text-label-lg">
                    {s.delivering
                      ? 'Memproses...'
                      : s.alreadySent
                        ? `Status: ${s.status}`
                        : 'Tandai Terkirim'}
                  </span>
                </button>
              </aside>
            </>
          )}
        </main>
      </div>
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
