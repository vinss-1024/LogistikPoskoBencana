import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { useAuth } from '../../../context/AuthContext';

export default function KoordinatorDesktop({ s }) {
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
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin flex items-center justify-between gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
              </div>
              <span className="font-title text-title-md text-light-on-surface">PoskoLogistik</span>
            </div>
            <div className="h-6 w-px bg-light-outline-variant hidden sm:block"></div>
            <span className="font-label text-label-lg text-light-primary hidden sm:inline">{`Koordinator ${namaPosko}`}</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-body text-body-md text-light-on-surface hidden sm:inline">{`${namaKoor} (${namaPosko})`}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-w-0 max-w-7xl w-full mx-auto">
          <main className="p-page-margin flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-light-on-surface">{`${namaPosko} — Penerimaan & Kebutuhan`}</h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {`Kelola konfirmasi penerimaan bantuan dan ajukan kebutuhan ${namaPosko} dalam satu halaman.`}
                </p>
              </div>
              <div role="tablist" aria-label="Bagian Koordinator Posko" className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1 gap-1">
                <button id="tab-pengiriman" role="tab" type="button" className={s.tab === 'pengiriman' ? 'px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change' : 'px-4 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change'} aria-selected={String(s.tab === 'pengiriman')} onClick={() => s.setTab('pengiriman')}>Pengiriman & Konfirmasi</button>
                <button id="tab-kebutuhan" role="tab" type="button" className={s.tab === 'kebutuhan' ? 'px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change' : 'px-4 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change'} aria-selected={String(s.tab === 'kebutuhan')} onClick={() => s.setTab('kebutuhan')}>Ajukan Kebutuhan Posko</button>
              </div>
            </div>

            {s.loadError && (
              <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container px-4 py-3 flex items-center justify-between gap-2">
                <span className="font-body text-body-md">{s.loadError}</span>
                <button type="button" onClick={s.reload} className="px-3 py-1 rounded border border-light-error font-label text-label-sm">
                  Muat Ulang
                </button>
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

            {s.loading ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex items-center justify-center gap-2 text-light-on-surface-variant">
                <span className="material-symbols-outlined text-[20px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
                <span className="font-body text-body-md">Memuat data posko...</span>
              </div>
            ) : (
              <>
                {s.tab === 'pengiriman' && (
                  <div id="panel-pengiriman" className="flex flex-col gap-gutter-lg">
                    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                      <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                        <h2 className="font-headline text-headline-md text-light-on-surface">{`Bagian A — Pengiriman Menuju ${namaPosko}`}</h2>
                        <span className="font-body text-body-sm text-light-on-surface-variant">Pilih pengiriman untuk melihat detail & konfirmasi</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                            <tr>
                              <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                <span className="font-label text-label-sm uppercase">ID</span>
                              </th>
                              <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                <span className="font-label text-label-sm uppercase">Pengirim</span>
                              </th>
                              <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                <span className="font-label text-label-sm uppercase">Tanggal</span>
                              </th>
                              <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                <span className="font-label text-label-sm uppercase">Item & Bukti</span>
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
                            {s.shipments.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                                  Belum ada pengiriman menuju posko Anda.
                                </td>
                              </tr>
                            ) : (
                              s.shipments.map((p) => {
                                const active = p.id_pengiriman === s.selectedId;
                                return (
                                  <tr key={p.id_pengiriman} className={active ? 'bg-light-secondary-container/40' : 'hover:bg-light-surface-container-low'}>
                                    <td className="px-gutter-md py-3">
                                      <span className="font-mono text-mono-sm text-light-primary">{`#${p.id_pengiriman}`}</span>
                                    </td>
                                    <td className="px-gutter-md py-3">
                                      <span className="font-body text-body-md text-light-on-surface">{p.nama_pengirim}</span>
                                    </td>
                                    <td className="px-gutter-md py-3">
                                      <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{p.tanggalLabel}</span>
                                    </td>
                                    <td className="px-gutter-md py-3">
                                      <span className="font-body text-body-sm text-light-on-surface tabular-nums">
                                        {`${p.jumlah_item} bahan • ${p.jumlah_bukti} foto bukti`}
                                      </span>
                                    </td>
                                    <td className="px-gutter-md py-3">
                                      <StatusBadge status={p.status} className="px-2.5 py-0.5" />
                                    </td>
                                    <td className="px-gutter-md py-3 text-right">
                                      {active ? (
                                        <span className="font-label text-label-sm text-light-primary">Sedang Dibuka</span>
                                      ) : (
                                        <button type="button" onClick={() => s.selectShipment(p.id_pengiriman)} className="text-light-primary hover:underline">
                                          <span className="font-label text-label-sm">Buka</span>
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </section>

                    {s.detailLoading ? (
                      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-md text-light-on-surface-variant">
                        Memuat detail pengiriman...
                      </div>
                    ) : cur && (
                      <>
                        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-gutter-sm">
                              <h2 className="font-title text-title-md text-light-on-surface">{`Progres Pengiriman #${cur.id_pengiriman}`}</h2>
                              <StatusBadge status={s.status} className="px-2.5 py-0.5" />
                            </div>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {`Pengirim: ${cur.nama_pengirim} • Tiba: ${cur.tibaLabel}`}
                            </span>
                          </div>
                          <StatusStepper status={s.status} times={s.times} size="md" minWidth={540} />
                        </section>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                          <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                            <div className="p-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-sm">
                              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                                <h2 className="font-headline text-headline-md text-light-on-surface">{`Bagian B — Konfirmasi Penerimaan (#${cur.id_pengiriman})`}</h2>
                                <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${s.metaTone}`}>
                                  {`Status: ${s.metaText}`}
                                </span>
                              </div>
                              <p className="font-body text-body-sm text-light-on-surface-variant">
                                {`Koordinator: ${namaKoor} • Isi jumlah yang benar-benar diterima (0 s.d. jumlah dikirim). Catatan selisih wajib diisi jika kurang.`}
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
                                    <tr key={r.id_detail_pengiriman} className={r.bad ? 'bg-light-error-container' : undefined}>
                                      <td className="px-gutter-md py-3.5">
                                        <span className={r.bad ? 'font-label text-label-lg text-light-on-error-container' : 'font-body text-body-md text-light-on-surface'}>
                                          {r.nama_bahan}
                                        </span>
                                      </td>
                                      <td className="px-gutter-md py-3.5">
                                        <span className={`font-body text-body-md ${r.bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums`}>
                                          {`${r.jumlah_dikirim} ${r.satuan}`}
                                        </span>
                                      </td>
                                      <td className="px-gutter-md py-3.5">
                                        <input
                                          type="number"
                                          min="0"
                                          max={r.jumlah_dikirim}
                                          value={r.recv}
                                          disabled={s.finished}
                                          onChange={(e) => s.setRecv(r.id_detail_pengiriman, e.target.value)}
                                          aria-label={`Jumlah ${r.nama_bahan} diterima`}
                                          className={`w-24 rounded border ${r.bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-1.5 text-body-md text-light-on-surface tabular-nums disabled:opacity-70`}
                                        />
                                      </td>
                                      <td className="px-gutter-md py-3.5">
                                        <span className={`font-label text-label-sm ${r.bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums`}>
                                          {r.diffText}
                                        </span>
                                      </td>
                                      <td className="px-gutter-md py-3.5">
                                        <input
                                          type="text"
                                          value={r.note}
                                          disabled={s.finished}
                                          onChange={(e) => s.setNote(r.id_detail_pengiriman, e.target.value)}
                                          placeholder={r.isShort ? 'WAJIB diisi karena ada selisih' : 'Opsional jika sesuai'}
                                          className={`w-full rounded border ${r.isShort ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface disabled:opacity-70`}
                                        />
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <div className="p-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3">
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface">Catatan Umum Penerimaan (Opsional)</span>
                                <input
                                  type="text"
                                  disabled={s.finished}
                                  value={s.catatanKonfirmasi}
                                  onChange={(e) => s.setCatatanKonfirmasi(e.target.value)}
                                  placeholder="Contoh: Bantuan sudah masuk ke tenda logistik posko"
                                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface disabled:opacity-70"
                                />
                              </label>
                              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                                {s.hasDiff && !s.finished ? (
                                  <div id="selisih-alert" className="flex items-center gap-gutter-sm text-light-error">
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">warning</span>
                                    <span className="font-label text-label-sm">Terdeteksi selisih. Status akan disimpan sebagai ada_selisih.</span>
                                  </div>
                                ) : (
                                  <div />
                                )}
                                <button
                                  id="confirm-submit-btn"
                                  type="button"
                                  className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed"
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
                            </div>
                          </section>

                          <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                            <div className="flex items-center justify-between gap-2">
                              <h2 className="font-title text-title-md text-light-on-surface">Foto Bukti Pengirim</h2>
                              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                                {`${cur.bukti.length} foto`}
                              </span>
                            </div>
                            {cur.bukti.length === 0 ? (
                              <p className="font-body text-body-sm text-light-on-surface-variant">
                                Belum ada foto bukti yang diunggah oleh pengirim.
                              </p>
                            ) : (
                              cur.bukti.map((b, idx) => (
                                <div key={b.id_bukti} className="flex flex-col gap-1.5 pb-3 border-b last:border-b-0 last:pb-0 border-light-outline-variant">
                                  <a href={b.urlFoto} target="_blank" rel="noopener noreferrer" title="Buka foto ukuran penuh">
                                    <ProofImage
                                      src={b.urlFoto}
                                      alt={`Foto bukti pengiriman #${idx + 1}`}
                                      className="w-full h-44 object-cover rounded border border-light-outline-variant"
                                    />
                                  </a>
                                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                    {`Diunggah oleh ${cur.nama_pengirim} • ${b.waktuLabel}`}
                                  </span>
                                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                                    {`Lokasi: ${b.latlng}`}
                                  </span>
                                  {b.keterangan && (
                                    <span className="font-body text-body-sm text-light-on-surface">{`"${b.keterangan}"`}</span>
                                  )}
                                </div>
                              ))
                            )}
                          </aside>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {s.tab === 'kebutuhan' && (
                  <div id="panel-kebutuhan" className="flex flex-col gap-gutter-lg">
                    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <h2 className="font-headline text-headline-md text-light-on-surface">{`Bagian C — Form Pengajuan Kebutuhan ${namaPosko}`}</h2>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            Permintaan awal berstatus menunggu, berubah diproses saat pengiriman dibuat Admin, dan terpenuhi setelah penerimaan sesuai.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={s.addReqRow}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-surface-container font-label text-label-sm"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                          <span>Tambah Item</span>
                        </button>
                      </div>
                      {s.reqError && (
                        <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                          <span className="font-body text-body-sm">{s.reqError}</span>
                        </div>
                      )}
                      <form id="req-form" className="flex flex-col gap-gutter-md" onSubmit={(e) => { e.preventDefault(); s.askReq(); }}>
                        <div className="flex flex-col gap-2.5">
                          {s.reqItems.map((row) => (
                            <div key={row.rowId} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end">
                              <label className="md:col-span-7 flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface">Pilih Bahan</span>
                                <select
                                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface"
                                  value={row.id_bahan}
                                  onChange={(e) => s.updateReqRow(row.rowId, { id_bahan: e.target.value })}
                                >
                                  {s.bahanList.map((b) => (
                                    <option key={b.id_bahan} value={String(b.id_bahan)}>
                                      {`${b.nama_bahan} (${b.satuan}) — Stok Gudang: ${b.jumlah_tersedia}`}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="md:col-span-4 flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface">Jumlah Diminta</span>
                                <input
                                  type="number"
                                  min="1"
                                  placeholder="1"
                                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums"
                                  value={row.jumlah_diminta}
                                  onChange={(e) => s.updateReqRow(row.rowId, { jumlah_diminta: e.target.value })}
                                />
                              </label>
                              <div className="md:col-span-1 flex justify-end pb-1">
                                {s.reqItems.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => s.removeReqRow(row.rowId)}
                                    aria-label="Hapus baris bahan"
                                    className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container"
                                  >
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end pt-2 border-t border-light-outline-variant">
                          <label className="md:col-span-9 flex flex-col gap-1.5">
                            <span className="font-label text-label-lg text-light-on-surface">Catatan Pengajuan (Opsional)</span>
                            <input
                              id="req-note"
                              type="text"
                              placeholder="Contoh: Kebutuhan dapur umum 3 hari ke depan"
                              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface"
                              value={s.reqNote}
                              onChange={(e) => s.setReqNote(e.target.value)}
                            />
                          </label>
                          <div className="md:col-span-3 flex justify-end">
                            <button
                              id="req-submit-btn"
                              type="submit"
                              disabled={s.reqSubmitting}
                              className="w-full inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60"
                            >
                              <span className="font-label text-label-lg">{s.reqSubmitting ? 'Mengirim...' : 'Ajukan Permintaan'}</span>
                            </button>
                          </div>
                        </div>
                      </form>
                    </section>

                    <section className="flex flex-col gap-gutter-sm">
                      <h2 className="font-headline text-headline-md text-light-on-surface">{`Daftar Permintaan ${namaPosko}`}</h2>
                      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                              <tr>
                                <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                  <span className="font-label text-label-sm uppercase">ID</span>
                                </th>
                                <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                  <span className="font-label text-label-sm uppercase">Bahan & Jumlah</span>
                                </th>
                                <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                  <span className="font-label text-label-sm uppercase">Tanggal</span>
                                </th>
                                <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                  <span className="font-label text-label-sm uppercase">Catatan</span>
                                </th>
                                <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                                  <span className="font-label text-label-sm uppercase">Status</span>
                                </th>
                                <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                                  <span className="font-label text-label-sm uppercase">Aksi</span>
                                </th>
                              </tr>
                            </thead>
                            <tbody id="req-tbody" className="divide-y divide-light-outline-variant">
                              {s.requests.length === 0 ? (
                                <tr>
                                  <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                                    Belum ada riwayat permintaan kebutuhan posko.
                                  </td>
                                </tr>
                              ) : (
                                s.requests.map((pp) => (
                                  <tr key={pp.id_permintaan}>
                                    <td className="px-gutter-md py-3.5">
                                      <span className="font-mono text-mono-sm text-light-primary">{`#REQ-${pp.id_permintaan}`}</span>
                                    </td>
                                    <td className="px-gutter-md py-3.5">
                                      <span className="font-body text-body-md text-light-on-surface">
                                        {(pp.items || []).map((it) => `${it.nama_bahan} (${it.jumlah_diminta} ${it.satuan})`).join(', ') || '—'}
                                      </span>
                                    </td>
                                    <td className="px-gutter-md py-3.5">
                                      <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{pp.tanggalLabel}</span>
                                    </td>
                                    <td className="px-gutter-md py-3.5">
                                      <span className="font-body text-body-sm text-light-on-surface-variant">{pp.catatan || '—'}</span>
                                    </td>
                                    <td className="px-gutter-md py-3.5">
                                      <StatusBadge status={pp.status} className="px-2.5 py-1" />
                                    </td>
                                    <td className="px-gutter-md py-3.5 text-right">
                                      {pp.status === 'menunggu' ? (
                                        <button
                                          type="button"
                                          disabled={s.reqSubmitting}
                                          onClick={() => s.askCancelPermintaan(pp)}
                                          className="text-light-error hover:underline font-label text-label-sm disabled:opacity-50"
                                        >
                                          Batalkan
                                        </button>
                                      ) : (
                                        <span className="font-body text-body-sm text-light-on-surface-variant">—</span>
                                      )}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
