import { Link } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { FOTO_BUKTI_KOORDINATOR } from '../../../data/assets';

function summarizeItems(items = []) {
  return items.map((it) => `${it.nama} ${it.kirim} ${it.unit}`).join(', ');
}

export default function KoordinatorDesktop({ s }) {
  const cur = s.currentShipment;
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin flex items-center justify-between gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
              </div>
              <span className="font-title text-title-md text-light-on-surface">PoskoLogistik</span>
            </div>
            <div className="h-6 w-px bg-light-outline-variant hidden sm:block"></div>
            <span className="font-label text-label-lg text-light-primary hidden sm:inline">Koordinator Posko Melati</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface hidden sm:inline">Siti Aminah (Posko Melati)</span>
            <Link
              to="/login"
              onClick={() => localStorage.removeItem('posko_auth_session')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </Link>
          </div>
        </header>
        <div className="flex-1 flex flex-col min-w-0 max-w-7xl w-full mx-auto">
          <main className="p-page-margin flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-light-on-surface">Posko Melati — Penerimaan & Kebutuhan</h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Kelola konfirmasi penerimaan bantuan dan ajukan kebutuhan Posko Melati dalam satu halaman.
                </p>
              </div>
              <div role="tablist" aria-label="Bagian Koordinator Posko" className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1 gap-1">
                <button id="tab-pengiriman" role="tab" type="button" className={s.tab === 'pengiriman' ? 'px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change' : 'px-4 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change'} aria-selected={String(s.tab === 'pengiriman')} onClick={() => s.setTab('pengiriman')}>Pengiriman & Konfirmasi</button>
                <button id="tab-kebutuhan" role="tab" type="button" className={s.tab === 'kebutuhan' ? 'px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change' : 'px-4 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change'} aria-selected={String(s.tab === 'kebutuhan')} onClick={() => s.setTab('kebutuhan')}>Ajukan Kebutuhan Posko</button>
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
            {s.tab === 'pengiriman' && cur && (
              <div id="panel-pengiriman" className="flex flex-col gap-gutter-lg">
                <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                  <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Bagian A — Pengiriman Menuju Posko Melati</h2>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Pilih pengiriman untuk melihat detail & konfirmasi</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <tr>
                          <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm uppercase">Kode</span>
                          </th>
                          <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm uppercase">Pengirim</span>
                          </th>
                          <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm uppercase">Tanggal</span>
                          </th>
                          <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm uppercase">Ringkasan Bahan</span>
                          </th>
                          <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm uppercase">Status</span>
                          </th>
                          <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                            <span className="font-label text-label-sm uppercase">Aksi</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {s.melatiShipments.map((p) => {
                          const active = p.kode === cur.kode;
                          return (
                            <tr key={p.kode} className={active ? 'bg-light-secondary-container/40' : 'hover:bg-light-surface-container-low'}>
                              <td className="px-gutter-md py-3">
                                <span className="font-mono text-mono-sm text-light-primary">{`#${p.kode}`}</span>
                              </td>
                              <td className="px-gutter-md py-3">
                                <span className="font-body text-body-md text-light-on-surface">{p.pengirim}</span>
                              </td>
                              <td className="px-gutter-md py-3">
                                <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{p.tanggal}</span>
                              </td>
                              <td className="px-gutter-md py-3">
                                <span className="font-body text-body-sm text-light-on-surface">{summarizeItems(p.items)}</span>
                              </td>
                              <td className="px-gutter-md py-3">
                                <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                              </td>
                              <td className="px-gutter-md py-3 text-right">
                                {active ? (
                                  <span className="font-label text-label-sm text-light-primary">Sedang Dibuka</span>
                                ) : (
                                  <button type="button" onClick={() => s.selectShipment(p.kode)} className="text-light-primary hover:underline">
                                    <span className="font-label text-label-sm">Buka</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
                <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-gutter-sm">
                      <h2 className="font-title text-title-md text-light-on-surface">{`Progres Pengiriman #${cur.kode}`}</h2>
                      <StatusBadge status={s.status} className="px-2.5 py-0.5" />
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{`Pengirim: ${cur.pengirim} • Tiba: ${cur.tiba || 'Menunggu tiba'}`}</span>
                  </div>
                  <StatusStepper status={s.status} times={s.times} size="md" minWidth={540} />
                </section>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                  <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                    <div className="p-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-sm">
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                        <h2 className="font-headline text-headline-md text-light-on-surface">{`Bagian B — Konfirmasi Penerimaan (#${cur.kode})`}</h2>
                        <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${s.metaTone}`}>Status Konfirmasi: {s.metaText}</span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Koordinator: Siti Aminah • Isi jumlah yang benar-benar diterima untuk setiap bahan.
                      </p>
                      {s.confirmError && (
                        <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                          <span className="font-body text-body-sm">{s.confirmError}</span>
                        </div>
                      )}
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
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Catatan Selisih</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody id="confirm-tbody" className="divide-y divide-light-outline-variant">
                          {s.rows.map((r) => (
                            <tr key={r.nama} className={r.bad ? 'bg-light-error-container' : undefined}>
                              <td className="px-gutter-md py-3.5">
                                <span className={r.bad ? 'font-label text-label-lg text-light-on-error-container' : 'font-body text-body-md text-light-on-surface'}>{r.nama}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span className={`font-body text-body-md ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums`}>{r.kirim} {r.unit}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <input type="number" min="0" value={r.recv} disabled={s.finished} onChange={(e) => s.setRecv(r.nama, e.target.value)} aria-label={`Jumlah ${r.nama} diterima`} className={`w-24 rounded border ${r.bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-1.5 text-body-md text-light-on-surface tabular-nums`} />
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span className={`font-label text-label-sm ${r.bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums`}>{r.diffText}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <input type="text" value={r.note} disabled={s.finished} onChange={(e) => s.setNote(r.nama, e.target.value)} placeholder={r.bad ? 'Wajib isi catatan selisih' : 'Opsional jika sesuai'} className={`w-full rounded border ${r.bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface`} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-low">
                      {s.hasDiff && !s.finished && (
                        <div id="selisih-alert" className="flex items-center gap-gutter-sm text-light-error">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">warning</span>
                          <span className="font-label text-label-sm">Terdeteksi selisih. Status akan disimpan sebagai ada_selisih.</span>
                        </div>
                      )}
                      <button id="confirm-submit-btn" type="button" className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed" disabled={s.finished} onClick={s.askConfirm}>
                        <span className="font-label text-label-lg">{s.finished ? (s.waitingDelivery ? 'Menunggu Pengirim Tiba' : 'Penerimaan Tersimpan') : 'Konfirmasi Penerimaan'}</span>
                      </button>
                    </div>
                  </section>
                  <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                    <h2 className="font-title text-title-md text-light-on-surface">Foto Bukti Pengirim</h2>
                    <ProofImage src={FOTO_BUKTI_KOORDINATOR} alt={`Foto bukti pengiriman dari ${cur.pengirim} di Posko Melati`} className="w-full h-48 object-cover rounded border border-light-outline-variant" />
                    <div className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">
                      <span className="font-body text-body-sm text-light-on-surface-variant">{`Diunggah oleh ${cur.pengirim} • ${cur.foto?.waktu || cur.tiba || '—'}`}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{`Lokasi: ${cur.foto?.latlng || '-7.094210, 107.125400'}`}</span>
                    </div>
                  </aside>
                </div>
              </div>
            )}
            {s.tab === 'kebutuhan' && (
              <div id="panel-kebutuhan" className="flex flex-col gap-gutter-lg">
                <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Bagian C — Form Pengajuan Kebutuhan Posko Melati</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Permintaan akan berstatus diproses saat pengiriman dibuat Admin, dan terpenuhi setelah penerimaan dikonfirmasi.
                    </p>
                  </div>
                  {s.reqError && (
                    <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                      <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                      <span className="font-body text-body-sm">{s.reqError}</span>
                    </div>
                  )}
                  <form id="req-form" className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end" onSubmit={(e) => { e.preventDefault(); s.askReq(); }}>
                    <label className="md:col-span-4 flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-light-on-surface">Pilih Bahan</span>
                      <select id="req-bahan" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.reqBahan} onChange={(e) => s.setReqBahan(e.target.value)}>
                        {s.bahanOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </label>
                    <label className="md:col-span-2 flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-light-on-surface">Jumlah</span>
                      <input id="req-qty" type="number" min="1" placeholder="1" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums" value={s.reqQty} onChange={(e) => s.setReqQty(e.target.value)} />
                    </label>
                    <label className="md:col-span-4 flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-light-on-surface">Keterangan (Opsional)</span>
                      <input id="req-note" type="text" placeholder="Contoh: Kebutuhan dapur umum 3 hari" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.reqNote} onChange={(e) => s.setReqNote(e.target.value)} />
                    </label>
                    <div className="md:col-span-2 flex justify-end">
                      <button id="req-submit-btn" type="submit" className="w-full inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                        <span className="font-label text-label-lg">Ajukan</span>
                      </button>
                    </div>
                  </form>
                </section>
                <section className="flex flex-col gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Permintaan Posko Melati</h2>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                          <tr>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Bahan</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Jumlah Kebutuhan</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Tanggal Pengajuan</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Keterangan</span>
                            </th>
                            <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                              <span className="font-label text-label-sm uppercase">Status</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody id="req-tbody" className="divide-y divide-light-outline-variant">
                          {s.requests.map((q, i) => (
                            <tr key={i}>
                              <td className="px-gutter-md py-3.5">
                                <span className="font-body text-body-md text-light-on-surface">{q.bahan}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span className="font-body text-body-md text-light-on-surface tabular-nums">{q.qty} {q.unit}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{q.tanggal}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span className="font-body text-body-sm text-light-on-surface-variant">{q.note}</span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <StatusBadge status={q.status} className="px-2.5 py-1" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
