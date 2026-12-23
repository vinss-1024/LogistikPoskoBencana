import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';

export default function DetailPengirimanDesktop({ s }) {
  const { d } = s;
  return (
    <>
      <AdminLayout
        left={
          <>
            <Link to="/admin/pengiriman" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span className="font-body text-body-md">Daftar Pengiriman</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-mono text-mono-sm text-light-primary">{`#${s.id}`}</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          {s.error ? (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-4 flex items-center justify-between gap-2">
              <span className="font-body text-body-md">{s.error}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={s.reload} className="px-3 py-1.5 rounded border border-light-error font-label text-label-sm">
                  Muat Ulang
                </button>
                <Link to="/admin/pengiriman" className="px-3 py-1.5 rounded bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
                  Kembali
                </Link>
              </div>
            </div>
          ) : s.loading || !d ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex items-center justify-center gap-2 text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[20px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
              <span className="font-body text-body-md">Memuat detail pengiriman...</span>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-gutter-sm">
                    <h1 className="font-headline text-headline-lg text-light-on-surface">{`Detail Pengiriman #${d.id_pengiriman}`}</h1>
                    <StatusBadge status={d.status} className="px-2.5 py-1" />
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {`${d.nama_posko}${d.desa_kecamatan ? ` (${d.desa_kecamatan})` : ''} • Dibuat ${d.tanggalLabel} • Pengirim: ${d.nama_pengirim}`}
                  </p>
                </div>
                {d.status === 'direncanakan' && (
                  <button
                    type="button"
                    disabled={s.cancelling}
                    onClick={s.askCancel}
                    className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-error text-light-on-error hover:opacity-90 disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cancel</span>
                    <span className="font-label text-label-lg">{s.cancelling ? 'Membatalkan...' : 'Batalkan Pengiriman'}</span>
                  </button>
                )}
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

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Posko Tujuan</span>
                  <span className="font-label text-label-lg text-light-on-surface">
                    {`${d.nama_posko}${d.desa_kecamatan ? ` (${d.desa_kecamatan})` : ''}`}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Admin Pembuat</span>
                  <span className="font-body text-body-md text-light-on-surface">{d.nama_admin}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Pengirim Ditugaskan</span>
                  <span className="font-body text-body-md text-light-on-surface">{d.nama_pengirim}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Status Pengiriman</span>
                  <div>
                    <StatusBadge status={d.status} className="px-2.5 py-0.5" />
                  </div>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Dibuat</span>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">{d.dibuatLabel}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Pengirim Berangkat</span>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">{d.berangkatLabel}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Bantuan Tiba</span>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">{d.tibaLabel}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Catatan Pengiriman</span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {d.catatan || (d.id_permintaan ? `Terkait Permintaan #REQ-${d.id_permintaan}` : '—')}
                  </span>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                    <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between">
                      <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Bahan & Hasil Konfirmasi Koordinator</h2>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{`Koordinator: ${d.nama_koordinator}`}</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                          <tr>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Nama Bahan</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Dikirim</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Diterima</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Selisih</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant">
                          {d.items.map((it) => {
                            const done = it.jumlah_diterima !== null;
                            const sel = done ? it.jumlah_diterima - it.jumlah_dikirim : 0;
                            const bad = done && sel !== 0;
                            return (
                              <tr key={it.id_detail_pengiriman} className={bad ? 'bg-light-error-container' : undefined}>
                                <td className="px-gutter-md py-3.5">
                                  <div className="flex flex-col">
                                    <span className={bad ? 'font-label text-label-lg text-light-on-error-container' : 'font-body text-body-md text-light-on-surface'}>
                                      {it.nama_bahan}
                                    </span>
                                    {it.catatan_selisih && (
                                      <span className="font-body text-body-sm text-light-on-error-container italic">
                                        {`Catatan: "${it.catatan_selisih}"`}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-gutter-md py-3.5">
                                  <span className={`font-body text-body-md ${bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums`}>
                                    {`${it.jumlah_dikirim} ${it.satuan}`}
                                  </span>
                                </td>
                                <td className="px-gutter-md py-3.5">
                                  <span className={`font-body text-body-md ${bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums`}>
                                    {done ? `${it.jumlah_diterima} ${it.satuan}` : '—'}
                                  </span>
                                </td>
                                <td className="px-gutter-md py-3.5">
                                  <span className={`font-label text-label-sm ${!done ? 'text-light-on-surface-variant' : bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums`}>
                                    {!done ? '—' : sel === 0 ? '0 (Sesuai)' : `${sel} ${it.satuan}`}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {d.konfirmasi && d.konfirmasi.catatan && (
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                      <h2 className="font-title text-title-md text-light-on-surface">
                        {d.status === 'ada_selisih' ? 'Catatan Selisih dari Koordinator' : 'Catatan Konfirmasi Koordinator'}
                      </h2>
                      <div className={`rounded border p-3 ${d.status === 'ada_selisih' ? 'border-light-error bg-light-error-container text-light-on-error-container' : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'}`}>
                        <p className="font-body text-body-md">{`"${d.konfirmasi.catatan}"`}</p>
                      </div>
                    </div>
                  )}
                </section>

                <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-title text-title-md text-light-on-surface">Bukti Pengiriman</h2>
                      <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                        {`${d.bukti.length} foto`}
                      </span>
                    </div>
                    {d.bukti.length === 0 ? (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Belum ada foto bukti yang diunggah oleh pengirim.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-gutter-md">
                        {d.bukti.map((b, idx) => (
                          <div key={b.id_bukti} className="flex flex-col gap-2 pb-3 border-b last:border-b-0 last:pb-0 border-light-outline-variant">
                            <a href={b.urlFoto} target="_blank" rel="noopener noreferrer" title="Buka foto ukuran penuh">
                              <ProofImage
                                src={b.urlFoto}
                                alt={`Foto bukti pengiriman #${idx + 1}`}
                                className="w-full h-48 object-cover rounded border border-light-outline-variant"
                              />
                            </a>
                            <div className="flex flex-col gap-1">
                              <div className="flex justify-between gap-2">
                                <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Upload</span>
                                <span className="font-body text-body-sm text-light-on-surface tabular-nums">{b.waktuLabel}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="font-label text-label-sm text-light-on-surface-variant">Koordinat</span>
                                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{b.latlng}</span>
                              </div>
                              {b.keterangan && (
                                <span className="font-body text-body-sm text-light-on-surface">{`"${b.keterangan}"`}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-title text-title-md text-light-on-surface">Progres Status Pengiriman</h2>
                      <StatusBadge status={d.status} className="px-2 py-0.5" />
                    </div>
                    <StatusStepper status={d.status} times={d.times} size="sm" minWidth={340} hint />
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>
      </AdminLayout>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
