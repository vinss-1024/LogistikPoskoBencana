import { Link } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { FOTO_BUKTI_KOORDINATOR } from '../../../data/assets';

function summarizeItems(items = []) {
  return items.map((it) => `${it.nama} ${it.kirim} ${it.unit}`).join(', ');
}

export default function KoordinatorMobile({ s }) {
  const cur = s.currentShipment;
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <header className="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-light-on-surface truncate leading-tight">Posko Melati</span>
              <span className="font-body text-body-sm text-light-on-surface-variant truncate leading-tight">Siti Aminah (Koordinator)</span>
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
            <h1 className="font-headline text-headline-md text-light-on-surface">Penerimaan & Kebutuhan Posko</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">Konfirmasi bantuan masuk dan ajukan kebutuhan Posko Melati.</p>
          </div>
          <div role="tablist" aria-label="Bagian Koordinator Posko" className="grid grid-cols-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1 gap-1">
            <button id="tab-pengiriman" role="tab" type="button" className={s.tab === 'pengiriman' ? 'px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change' : 'px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change'} aria-selected={String(s.tab === 'pengiriman')} onClick={() => s.setTab('pengiriman')}>Pengiriman & Konfirmasi</button>
            <button id="tab-kebutuhan" role="tab" type="button" className={s.tab === 'kebutuhan' ? 'px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change' : 'px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change'} aria-selected={String(s.tab === 'kebutuhan')} onClick={() => s.setTab('kebutuhan')}>Ajukan Kebutuhan</button>
          </div>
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
          {s.tab === 'pengiriman' && cur && (
            <div id="panel-pengiriman" className="flex flex-col gap-4">
              <section className="flex flex-col gap-2.5">
                <h2 className="font-title text-title-md text-light-on-surface">Bagian A — Pengiriman ke Posko</h2>
                {s.melatiShipments.map((p) => {
                  const active = p.kode === cur.kode;
                  return (
                    <button
                      key={p.kode}
                      type="button"
                      onClick={() => s.selectShipment(p.kode)}
                      className={`text-left w-full rounded-md p-3.5 flex flex-col gap-1.5 border ${
                        active
                          ? 'bg-light-secondary-container/40 border-light-primary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="font-mono text-mono-sm text-light-primary">
                          {`#${p.kode}${active ? ' (Dipilih)' : ''}`}
                        </span>
                        <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                      </div>
                      <span className="font-body text-body-sm text-light-on-surface">{`Pengirim: ${p.pengirim} • ${p.tanggal}`}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{summarizeItems(p.items)}</span>
                    </button>
                  );
                })}
              </section>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">{`Progres Status #${cur.kode}`}</h2>
                  <StatusBadge status={s.status} className="px-2.5 py-0.5" />
                </div>
                <StatusStepper status={s.status} times={s.times} size="sm" minWidth={440} pendingText="Menunggu" />
              </section>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                <div className="p-4 border-b border-light-outline-variant flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">{`Bagian B — Konfirmasi Penerimaan (#${cur.kode})`}</h2>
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
                <div id="confirm-list" className="divide-y divide-light-outline-variant">
                  {s.rows.map((r) => (
                    <article key={r.nama} className={`p-4 flex flex-col gap-3${r.bad ? ' bg-light-error-container' : ''}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-label text-label-lg ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface'}`}>{r.nama}</span>
                        <span className={`font-label text-label-sm ${r.bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums`}>{r.diffText}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 items-end">
                        <div className="flex flex-col gap-1">
                          <span className={`font-body text-body-sm ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Jumlah Dikirim</span>
                          <span className={`font-body text-body-md ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums py-2`}>{r.kirim} {r.unit}</span>
                        </div>
                        <label className="flex flex-col gap-1">
                          <span className={`font-body text-body-sm ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Jumlah Diterima</span>
                          <input type="number" min="0" value={r.recv} disabled={s.finished} onChange={(e) => s.setRecv(r.nama, e.target.value)} aria-label={`Jumlah ${r.nama} diterima`} className={`w-full rounded border ${r.bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-2 text-body-md text-light-on-surface tabular-nums`} />
                        </label>
                      </div>
                      <label className="flex flex-col gap-1">
                        <span className={`font-body text-body-sm ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Catatan Selisih</span>
                        <input type="text" value={r.note} disabled={s.finished} onChange={(e) => s.setNote(r.nama, e.target.value)} placeholder={r.bad ? 'Wajib isi catatan selisih' : 'Opsional jika sesuai'} className={`w-full rounded border ${r.bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-2 text-body-sm text-light-on-surface`} />
                      </label>
                    </article>
                  ))}
                </div>
                <div className="p-4 border-t border-light-outline-variant flex flex-col gap-3 bg-light-surface-container-low">
                  {s.hasDiff && !s.finished && (
                    <div id="selisih-alert" className="flex items-start gap-2 text-light-error">
                      <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">warning</span>
                      <span className="font-label text-label-sm">Terdeteksi selisih. Status akan disimpan sebagai ada_selisih.</span>
                    </div>
                  )}
                  <button id="confirm-submit-btn" type="button" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed" disabled={s.finished} onClick={s.askConfirm}>
                    <span className="font-label text-label-lg">{s.finished ? (s.waitingDelivery ? 'Menunggu Pengirim Tiba' : 'Penerimaan Tersimpan') : 'Konfirmasi Penerimaan'}</span>
                  </button>
                </div>
              </section>
              <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-light-on-surface">Foto Bukti Pengirim</h2>
                <ProofImage src={FOTO_BUKTI_KOORDINATOR} alt={`Foto bukti pengiriman dari ${cur.pengirim} di Posko Melati`} className="w-full h-44 object-cover rounded border border-light-outline-variant" />
                <span className="font-body text-body-sm text-light-on-surface-variant">{`Diunggah oleh ${cur.pengirim} • ${cur.foto?.waktu || cur.tiba || '—'}`}</span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{`Lokasi: ${cur.foto?.latlng || '-7.094210, 107.125400'}`}</span>
              </aside>
            </div>
          )}
          {s.tab === 'kebutuhan' && (
            <div id="panel-kebutuhan" className="flex flex-col gap-4">
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3.5">
                <h2 className="font-title text-title-md text-light-on-surface">Bagian C — Form Permintaan Baru</h2>
                {s.reqError && (
                  <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <span className="font-body text-body-sm">{s.reqError}</span>
                  </div>
                )}
                <form id="req-form" className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); s.askReq(); }}>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Pilih Bahan</span>
                    <select id="req-bahan" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.reqBahan} onChange={(e) => s.setReqBahan(e.target.value)}>
                      {s.bahanOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Jumlah</span>
                    <input id="req-qty" type="number" min="1" placeholder="1" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums" value={s.reqQty} onChange={(e) => s.setReqQty(e.target.value)} />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Keterangan (Opsional)</span>
                    <input id="req-note" type="text" placeholder="Contoh: Kebutuhan dapur umum 3 hari" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.reqNote} onChange={(e) => s.setReqNote(e.target.value)} />
                  </label>
                  <button id="req-submit-btn" type="submit" className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                    <span className="font-label text-label-lg">Ajukan</span>
                  </button>
                </form>
              </section>
              <section className="flex flex-col gap-2.5">
                <h2 className="font-title text-title-md text-light-on-surface">Daftar Permintaan Posko Melati</h2>
                <div id="req-list" className="flex flex-col gap-2.5">
                  {s.requests.map((q, i) => (
                    <article key={i} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-lg text-light-on-surface">{q.bahan} • {q.qty} {q.unit}</span>
                        <StatusBadge status={q.status} className="px-2.5 py-0.5" />
                      </div>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{q.note}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">Tanggal Pengajuan: {q.tanggal}</span>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
