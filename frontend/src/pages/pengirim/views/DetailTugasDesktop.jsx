import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { useAuth } from '../../../context/AuthContext';

export default function DetailTugasDesktop({ s, d }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const namaPengirim = user?.nama || 'Pengirim';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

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
            <span className="font-mono text-mono-sm text-light-primary">{`#${s.id}`}</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface hidden sm:inline">{`${namaPengirim} (Pengirim)`}</span>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-w-0 max-w-7xl w-full mx-auto">
          <main className="p-page-margin flex flex-col gap-gutter-lg">
            {s.loadError ? (
              <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-4 flex items-center justify-between gap-2">
                <span className="font-body text-body-md">{s.loadError}</span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={s.reload} className="px-3 py-1.5 rounded border border-light-error font-label text-label-sm">
                    Muat Ulang
                  </button>
                  <Link to="/pengirim/tugas" className="px-3 py-1.5 rounded bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
                    Kembali
                  </Link>
                </div>
              </div>
            ) : s.loading || !d ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex items-center justify-center gap-2 text-light-on-surface-variant">
                <span className="material-symbols-outlined text-[20px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
                <span className="font-body text-body-md">Memuat detail tugas...</span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-gutter-sm">
                      <h1 className="font-headline text-headline-lg text-light-on-surface">{`Detail Tugas #${d.id_pengiriman}`}</h1>
                      <StatusBadge status={s.status} className="px-2.5 py-1" />
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {`Tujuan: ${d.nama_posko}${d.desa_kecamatan ? ` (${d.desa_kecamatan})` : ''} • Koordinator: ${d.nama_koordinator}${d.no_hp_koordinator ? ` (${d.no_hp_koordinator})` : ''}`}
                    </p>
                  </div>
                </div>

                {s.actionError && (
                  <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
                    <span className="font-body text-body-md">{s.actionError}</span>
                  </div>
                )}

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
                    <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-2">
                      <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Bahan yang Dibawa</h2>
                      {d.alamat_posko && (
                        <span className="font-body text-body-sm text-light-on-surface-variant">{d.alamat_posko}</span>
                      )}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                          <tr>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">ID Bahan</span>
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
                            <tr key={it.id_detail_pengiriman}>
                              <td className="px-gutter-md py-3.5">
                                <span className="font-mono text-mono-sm text-light-on-surface-variant">{`#${it.id_bahan}`}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span className="font-body text-body-md text-light-on-surface">{it.nama_bahan}</span>
                              </td>
                              <td className="px-gutter-md py-3.5 text-right">
                                <span className="font-label text-label-lg text-light-on-surface tabular-nums">{`${it.jumlah_dikirim} ${it.satuan}`}</span>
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
                        className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded ${
                          s.canStart
                            ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change'
                            : 'bg-light-surface-container-highest text-light-on-surface-variant border border-light-outline-variant cursor-not-allowed'
                        }`}
                      >
                        <span className="font-label text-label-sm">{s.starting ? 'Memproses...' : 'Mulai Perjalanan'}</span>
                      </button>
                    </div>

                    <div className="flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-lg text-light-on-surface">2. Unggah Foto Bukti (Wajib)</span>
                        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">{`${s.buktiCount} tersimpan`}</span>
                      </div>

                      {s.status === 'dalam_perjalanan' && (
                        <div id="upload-box" className="border border-dashed border-light-outline rounded-md p-gutter-md bg-light-surface-container-low flex flex-col gap-3">
                          <div className="flex flex-col items-center text-center gap-1.5">
                            <span className="material-symbols-outlined text-[28px] text-light-primary" aria-hidden="true">add_a_photo</span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              Pilih 1–5 foto bukti serah terima (JPG/PNG/WEBP, maks 5 MB/foto).
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              disabled={!s.canUpload}
                              onChange={s.handleFileChange}
                              className="w-full text-body-sm text-light-on-surface file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-light-primary file:bg-light-surface-container-lowest file:text-light-primary file:font-label file:text-label-sm"
                            />
                            {s.selectedFiles.length > 0 && (
                              <span className="font-body text-body-sm text-light-primary">
                                {`${s.selectedFiles.length} file dipilih: ${s.selectedFiles.map((f) => f.name).join(', ')}`}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-label text-label-sm text-light-on-surface">Koordinat GPS (Opsional)</span>
                              <button
                                type="button"
                                disabled={s.gpsLoading}
                                onClick={s.captureGps}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary text-light-primary hover:bg-light-surface-container font-label text-label-sm disabled:opacity-50"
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
                                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface"
                              />
                              <input
                                type="text"
                                placeholder="Longitude"
                                value={s.longitude}
                                onChange={(e) => s.setLongitude(e.target.value)}
                                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface"
                              />
                            </div>
                            {s.gpsMessage && (
                              <span className="font-body text-[12px] text-light-on-surface-variant">{s.gpsMessage}</span>
                            )}
                          </div>

                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-sm text-light-on-surface">Keterangan Foto (Opsional)</span>
                            <textarea
                              rows="2"
                              value={s.keterangan}
                              onChange={(e) => s.setKeterangan(e.target.value)}
                              placeholder="Contoh: Bantuan diterima di tenda logistik utama..."
                              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface placeholder:text-light-outline"
                            />
                          </label>

                          <button
                            type="button"
                            disabled={!s.canUpload || s.selectedFiles.length === 0}
                            onClick={s.uploadBukti}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cloud_upload</span>
                            <span className="font-label text-label-sm">{s.uploading ? 'Mengunggah...' : 'Unggah Foto Bukti'}</span>
                          </button>
                        </div>
                      )}

                      {s.status === 'direncanakan' && (
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Mulai perjalanan terlebih dahulu untuk dapat mengunggah foto bukti pengiriman.
                        </p>
                      )}

                      {d.bukti.length > 0 && (
                        <div id="photo-preview" className="flex flex-col gap-2.5 pt-1">
                          {d.bukti.map((b, idx) => (
                            <div key={b.id_bukti} className="rounded border border-light-outline-variant p-2 flex flex-col gap-1.5 bg-light-surface-container-low">
                              <a href={b.urlFoto} target="_blank" rel="noopener noreferrer" title="Buka foto ukuran penuh">
                                <ProofImage
                                  src={b.urlFoto}
                                  alt={`Foto bukti pengiriman #${idx + 1}`}
                                  className="w-full h-36 object-cover rounded border border-light-outline-variant"
                                />
                              </a>
                              <div className="flex items-center justify-between gap-2 text-[12px] text-light-on-surface-variant">
                                <span className="tabular-nums">{b.waktuLabel}</span>
                                <span className="font-mono tabular-nums">{b.latlng}</span>
                              </div>
                              {b.keterangan && (
                                <span className="font-body text-body-sm text-light-on-surface">{`"${b.keterangan}"`}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      id="mark-delivered-btn"
                      type="button"
                      className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed"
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
                </div>
              </>
            )}
          </main>
        </div>
      </div>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
