import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { useAuth } from '../../../context/AuthContext';

export default function KoordinatorMobile({ s }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const namaKoor = user?.nama || 'Koordinator';
  const namaPosko = user?.nama_posko || 'Posko Bantuan';
  const cur = s.currentShipment;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div className="min-h-screen flex flex-col">
        <header className="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-light-on-surface truncate leading-tight">{namaPosko}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant truncate leading-tight">{`${namaKoor} (Koordinator)`}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </button>
          </div>
        </header>

        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Penerimaan & Kebutuhan Posko</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">{`Konfirmasi bantuan masuk dan ajukan kebutuhan ${namaPosko}.`}</p>
          </div>

          <div role="tablist" aria-label="Bagian Koordinator Posko" className="grid grid-cols-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1 gap-1">
            <button id="tab-pengiriman" role="tab" type="button" className={s.tab === 'pengiriman' ? 'px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change' : 'px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change'} aria-selected={String(s.tab === 'pengiriman')} onClick={() => s.setTab('pengiriman')}>Pengiriman & Konfirmasi</button>
            <button id="tab-kebutuhan" role="tab" type="button" className={s.tab === 'kebutuhan' ? 'px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change' : 'px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change'} aria-selected={String(s.tab === 'kebutuhan')} onClick={() => s.setTab('kebutuhan')}>Ajukan Kebutuhan</button>
          </div>

          {s.loadError && (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-sm">{s.loadError}</span>
              <button type="button" onClick={s.reload} className="px-2.5 py-1 rounded border border-light-error font-label text-label-sm shrink-0">
                Ulangi
              </button>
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

          {s.loading ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
              Memuat data posko...
            </div>
          ) : (
            <>
              {s.tab === 'pengiriman' && (
                <div id="panel-pengiriman" className="flex flex-col gap-4">
                  <section className="flex flex-col gap-2.5">
                    <h2 className="font-title text-title-md text-light-on-surface">Bagian A — Pengiriman ke Posko</h2>
                    {s.shipments.length === 0 ? (
                      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 text-center font-body text-body-sm text-light-on-surface-variant">
                        Belum ada pengiriman menuju posko Anda.
                      </div>
                    ) : (
                      s.shipments.map((p) => {
                        const active = p.id_pengiriman === s.selectedId;
                        return (
                          <button
                            key={p.id_pengiriman}
                            type="button"
                            onClick={() => s.selectShipment(p.id_pengiriman)}
                            className={`text-left w-full rounded-md p-3.5 flex flex-col gap-1.5 border ${
                              active
                                ? 'bg-light-secondary-container/40 border-light-primary'
                                : 'bg-light-surface-container-lowest border-light-outline-variant'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 w-full">
                              <span className="font-mono text-mono-sm text-light-primary">
                                {`#${p.id_pengiriman}${active ? ' (Dipilih)' : ''}`}
                              </span>
                              <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                            </div>
                            <span className="font-body text-body-sm text-light-on-surface">{`Pengirim: ${p.nama_pengirim} • ${p.tanggalLabel}`}</span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">{`${p.jumlah_item} bahan • ${p.jumlah_bukti} foto bukti`}</span>
                          </button>
                        );
                      })
                    )}
                  </section>

                  {s.detailLoading ? (
                    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 text-center font-body text-body-sm text-light-on-surface-variant">
                      Memuat detail pengiriman...
                    </div>
                  ) : cur && (
                    <>
                      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-title text-title-md text-light-on-surface">{`Progres Status #${cur.id_pengiriman}`}</h2>
                          <StatusBadge status={s.status} className="px-2.5 py-0.5" />
                        </div>
                        <StatusStepper status={s.status} times={s.times} size="sm" minWidth={440} pendingText="Menunggu" />
                      </section>

                      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                        <div className="p-4 border-b border-light-outline-variant flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-title text-title-md text-light-on-surface">{`Bagian B — Konfirmasi (#${cur.id_pengiriman})`}</h2>
                            <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${s.metaTone}`}>{s.metaText}</span>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {`Koordinator: ${namaKoor} • Isi jumlah diterima (0 s.d. dikirim).`}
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
                            <article key={r.id_detail_pengiriman} className={`p-4 flex flex-col gap-3${r.bad ? ' bg-light-error-container' : ''}`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className={`font-label text-label-lg ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface'}`}>{r.nama_bahan}</span>
                                <span className={`font-label text-label-sm ${r.bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums`}>{r.diffText}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-3 items-end">
                                <div className="flex flex-col gap-1">
                                  <span className={`font-body text-body-sm ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Jumlah Dikirim</span>
                                  <span className={`font-body text-body-md ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums py-2`}>{`${r.jumlah_dikirim} ${r.satuan}`}</span>
                                </div>
                                <label className="flex flex-col gap-1">
                                  <span className={`font-body text-body-sm ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Jumlah Diterima</span>
                                  <input
                                    type="number"
                                    min="0"
                                    max={r.jumlah_dikirim}
                                    value={r.recv}
                                    disabled={s.finished}
                                    onChange={(e) => s.setRecv(r.id_detail_pengiriman, e.target.value)}
                                    aria-label={`Jumlah ${r.nama_bahan} diterima`}
                                    className={`w-full rounded border ${r.bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-2 text-body-md text-light-on-surface tabular-nums`}
                                  />
                                </label>
                              </div>
                              <label className="flex flex-col gap-1">
                                <span className={`font-body text-body-sm ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>
                                  {r.isShort ? 'Catatan Selisih (Wajib)' : 'Catatan Selisih'}
                                </span>
                                <input
                                  type="text"
                                  value={r.note}
                                  disabled={s.finished}
                                  onChange={(e) => s.setNote(r.id_detail_pengiriman, e.target.value)}
                                  placeholder={r.isShort ? 'WAJIB isi catatan selisih' : 'Opsional jika sesuai'}
                                  className={`w-full rounded border ${r.isShort ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-2 text-body-sm text-light-on-surface`}
                                />
                              </label>
                            </article>
                          ))}
                        </div>
                        <div className="p-4 border-t border-light-outline-variant flex flex-col gap-3 bg-light-surface-container-low">
                          <input
                            type="text"
                            disabled={s.finished}
                            value={s.catatanKonfirmasi}
                            onChange={(e) => s.setCatatanKonfirmasi(e.target.value)}
                            placeholder="Catatan umum penerimaan (opsional)..."
                            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                          />
                          {s.hasDiff && !s.finished && (
                            <div id="selisih-alert" className="flex items-start gap-2 text-light-error">
                              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">warning</span>
                              <span className="font-label text-label-sm">Terdeteksi selisih. Status akan disimpan sebagai ada_selisih.</span>
                            </div>
                          )}
                          <button
                            id="confirm-submit-btn"
                            type="button"
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed"
                            disabled={!s.canConfirm}
                            onClick={s.askConfirm}
                          >
                            <span className="font-label text-label-lg">
                              {s.confirmSubmitting
                                ? 'Menyimpan...'
                                : s.finished
                                  ? (s.waitingDelivery ? 'Menunggu Pengirim Tiba' : `Status: ${s.status}`)
                                  : 'Konfirmasi Penerimaan'}
                            </span>
                          </button>
                        </div>
                      </section>

                      <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-title text-title-md text-light-on-surface">Foto Bukti Pengirim</h2>
                          <span className="font-label text-label-sm text-light-on-surface-variant">{`${cur.bukti.length} foto`}</span>
                        </div>
                        {cur.bukti.length === 0 ? (
                          <p className="font-body text-body-sm text-light-on-surface-variant">Belum ada foto bukti diunggah.</p>
                        ) : (
                          cur.bukti.map((b, idx) => (
                            <div key={b.id_bukti} className="flex flex-col gap-1.5 pb-3 border-b last:border-b-0 last:pb-0 border-light-outline-variant">
                              <a href={b.urlFoto} target="_blank" rel="noopener noreferrer">
                                <ProofImage src={b.urlFoto} alt={`Foto bukti #${idx + 1}`} className="w-full h-44 object-cover rounded border border-light-outline-variant" />
                              </a>
                              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{`${cur.nama_pengirim} • ${b.waktuLabel}`}</span>
                              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{`Lokasi: ${b.latlng}`}</span>
                            </div>
                          ))
                        )}
                      </aside>
                    </>
                  )}
                </div>
              )}

              {s.tab === 'kebutuhan' && (
                <div id="panel-kebutuhan" className="flex flex-col gap-4">
                  <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-title text-title-md text-light-on-surface">Bagian C — Form Permintaan Baru</h2>
                      <button
                        type="button"
                        onClick={s.addReqRow}
                        className="px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm"
                      >
                        + Item
                      </button>
                    </div>
                    {s.reqError && (
                      <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                        <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                        <span className="font-body text-body-sm">{s.reqError}</span>
                      </div>
                    )}
                    <form id="req-form" className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); s.askReq(); }}>
                      {s.reqItems.map((row) => (
                        <div key={row.rowId} className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-label-sm text-light-on-surface">Bahan Bantuan</span>
                            {s.reqItems.length > 1 && (
                              <button type="button" onClick={() => s.removeReqRow(row.rowId)} className="text-light-error font-label text-label-sm">
                                Hapus
                              </button>
                            )}
                          </div>
                          <select
                            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                            value={row.id_bahan}
                            onChange={(e) => s.updateReqRow(row.rowId, { id_bahan: e.target.value })}
                          >
                            {s.bahanList.map((b) => (
                              <option key={b.id_bahan} value={String(b.id_bahan)}>
                                {`${b.nama_bahan} (${b.satuan}) — Stok: ${b.jumlah_tersedia}`}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="1"
                            placeholder="Jumlah diminta"
                            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface tabular-nums"
                            value={row.jumlah_diminta}
                            onChange={(e) => s.updateReqRow(row.rowId, { jumlah_diminta: e.target.value })}
                          />
                        </div>
                      ))}
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-lg text-light-on-surface">Catatan (Opsional)</span>
                        <input
                          id="req-note"
                          type="text"
                          placeholder="Contoh: Kebutuhan dapur umum 3 hari"
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface"
                          value={s.reqNote}
                          onChange={(e) => s.setReqNote(e.target.value)}
                        />
                      </label>
                      <button
                        id="req-submit-btn"
                        type="submit"
                        disabled={s.reqSubmitting}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60"
                      >
                        <span className="font-label text-label-lg">{s.reqSubmitting ? 'Mengirim...' : 'Ajukan Permintaan'}</span>
                      </button>
                    </form>
                  </section>

                  <section className="flex flex-col gap-2.5">
                    <h2 className="font-title text-title-md text-light-on-surface">{`Daftar Permintaan ${namaPosko}`}</h2>
                    <div id="req-list" className="flex flex-col gap-2.5">
                      {s.requests.length === 0 ? (
                        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 text-center font-body text-body-sm text-light-on-surface-variant">
                          Belum ada riwayat permintaan kebutuhan posko.
                        </div>
                      ) : (
                        s.requests.map((pp) => (
                          <article key={pp.id_permintaan} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-mono-sm text-light-primary">{`#REQ-${pp.id_permintaan}`}</span>
                              <StatusBadge status={pp.status} className="px-2.5 py-0.5" />
                            </div>
                            <span className="font-label text-label-lg text-light-on-surface">
                              {(pp.items || []).map((it) => `${it.nama_bahan} (${it.jumlah_diminta} ${it.satuan})`).join(', ') || '—'}
                            </span>
                            {pp.catatan && (
                              <span className="font-body text-body-sm text-light-on-surface-variant">{pp.catatan}</span>
                            )}
                            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-light-outline-variant">
                              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{pp.tanggalLabel}</span>
                              {pp.status === 'menunggu' && (
                                <button
                                  type="button"
                                  disabled={s.reqSubmitting}
                                  onClick={() => s.askCancelPermintaan(pp)}
                                  className="text-light-error hover:underline font-label text-label-sm"
                                >
                                  Batalkan
                                </button>
                              )}
                            </div>
                          </article>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
