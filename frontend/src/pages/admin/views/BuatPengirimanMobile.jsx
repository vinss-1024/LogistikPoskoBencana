import { Link } from 'react-router-dom';
import AdminMobileLayout from '../../../layouts/AdminMobileLayout';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import TambahBahanModalMobile from '../../../components/TambahBahanModalMobile';
import { formatBahanOptionLabel } from '../../../utils/format';
import { stokBadge } from '../buatPengirimanUtils';

export default function BuatPengirimanMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <Link to="/admin/pengiriman" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
              <span className="font-body text-body-md">Pengiriman</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-title text-title-md text-light-on-surface truncate">Buat Pengiriman</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Buat Pengiriman Baru</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Stok gudang otomatis berkurang saat pengiriman dibuat. Pengiriman dicegah jika stok tidak mencukupi.
            </p>
          </div>

          {s.loadError ? (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex flex-col gap-2">
              <span className="font-body text-body-sm">{s.loadError}</span>
              <button type="button" onClick={s.reload} className="self-start px-3 py-1 rounded border border-light-error font-label text-label-sm">
                Muat Ulang
              </button>
            </div>
          ) : s.loading ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
              Memuat data pengiriman...
            </div>
          ) : (
            <>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-4">
                <div className="flex flex-col gap-3">
                  {s.permintaanList.length > 0 && (
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-lg text-light-on-surface">Permintaan Posko (Opsional)</span>
                      <select
                        id="select-permintaan"
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                        value={s.idPermintaan}
                        onChange={(e) => s.setIdPermintaan(e.target.value)}
                      >
                        <option value="">— Tanpa Permintaan —</option>
                        {s.permintaanList.map((pp) => (
                          <option key={pp.id_permintaan} value={String(pp.id_permintaan)}>
                            {`#REQ-${pp.id_permintaan} — ${pp.nama_posko} (${(pp.items || []).length} bahan)`}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Posko Tujuan</span>
                    <select id="select-posko" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.idPosko} onChange={(e) => s.setIdPosko(e.target.value)}>
                      {s.poskoList.map((p) => (
                        <option key={p.id_posko} value={String(p.id_posko)}>{`${p.nama_posko} (Koord: ${p.nama_koordinator})`}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Pilih Pengirim</span>
                    <select id="select-pengirim" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.idPengirim} onChange={(e) => s.setIdPengirim(e.target.value)}>
                      {s.pengirimList.map((u) => (
                        <option key={u.id_user} value={String(u.id_user)}>{`${u.nama}${u.no_hp ? ` (${u.no_hp})` : ''}`}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Catatan (Opsional)</span>
                    <input
                      type="text"
                      placeholder="Contoh: Armada Truk 01"
                      value={s.catatan}
                      onChange={(e) => s.setCatatan(e.target.value)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">Daftar Bahan yang Dikirim</h2>
                    <button id="add-item-btn" type="button" className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-surface-container transition-colors duration-state-change" onClick={s.openModal}>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                      <span className="font-label text-label-sm">Tambah Bahan</span>
                    </button>
                  </div>
                  <div id="items-container" className="flex flex-col gap-2.5">
                    {s.isEmpty ? (
                      <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-low p-4 text-center flex flex-col items-center gap-1">
                        <span className="material-symbols-outlined text-[22px] text-light-on-surface-variant" aria-hidden="true">inventory_2</span>
                        <span className="font-label text-label-sm text-light-on-surface">Daftar bahan masih kosong</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          Klik tombol &quot;Tambah Bahan&quot; untuk memilih barang dari stok gudang.
                        </span>
                      </div>
                    ) : (
                      s.items.map((it) => {
                        const b = s.bahanList.find((x) => String(x.id_bahan) === String(it.id_bahan));
                        const qty = parseInt(it.qty || '0', 10);
                        const totalReq = s.totalByBahan[it.id_bahan] || 0;
                        const bad = !b || !Number.isFinite(qty) || qty <= 0 || totalReq > b.jumlah_tersedia;
                        return (
                          <div key={it.id} className={`flex flex-col gap-2.5 p-3 rounded border ${bad ? 'border-light-error bg-light-error-container' : 'border-light-outline-variant bg-light-surface-container-low'}`}>
                            <div className="flex items-start justify-between gap-2">
                              <label className="flex-1 flex flex-col gap-1">
                                <span className={`font-label text-label-sm ${bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Bahan (Stok Gudang)</span>
                                <select value={String(it.id_bahan)} onChange={(e) => s.updateItem(it.id, { id_bahan: e.target.value })} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface">
                                  {s.bahanList.map((o) => (
                                    <option key={o.id_bahan} value={String(o.id_bahan)}>{formatBahanOptionLabel(o, '(Rendah)')}</option>
                                  ))}
                                </select>
                              </label>
                              <button
                                type="button"
                                aria-label="Hapus bahan"
                                onClick={() => s.removeItem(it.id)}
                                className="mt-5 w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container shrink-0"
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                              </button>
                            </div>
                            <div className="flex items-end justify-between gap-3">
                              <label className="flex-1 flex flex-col gap-1">
                                <span className={`font-label text-label-sm ${bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Jumlah Kirim</span>
                                <input type="number" min="1" value={it.qty} onChange={(e) => s.updateItem(it.id, { qty: e.target.value })} className={`w-full rounded border ${bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums`} />
                              </label>
                              <span className={`${bad ? 'font-label text-label-sm text-light-on-error-container' : 'font-body text-body-sm text-success'} pb-2 shrink-0`}>
                                {b ? stokBadge(it, b, totalReq, bad) : 'Tidak ditemukan'}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>

              <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3.5">
                <h2 className="font-title text-title-md text-light-on-surface">Ringkasan Pengiriman</h2>
                <div className="flex flex-col gap-2 py-2.5 border-y border-light-outline-variant">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-light-on-surface-variant">Posko Tujuan</span>
                    <span id="summary-posko" className="font-label text-label-lg text-light-on-surface text-right">{s.poskoNama}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-light-on-surface-variant">Pengirim</span>
                    <span id="summary-pengirim" className="font-label text-label-lg text-light-on-surface text-right">{s.pengirimNama}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-light-on-surface-variant">Total Jenis Bahan</span>
                    <span id="summary-count" className="font-label text-label-lg text-light-on-surface tabular-nums">{`${s.items.length} bahan`}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-light-on-surface-variant">Status Awal</span>
                    <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container">direncanakan</span>
                  </div>
                </div>
                {s.submitError && (
                  <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <span className="font-body text-body-sm">{s.submitError}</span>
                  </div>
                )}
                {s.isEmpty && (
                  <div role="status" className="rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant p-3 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">info</span>
                    <span className="font-body text-body-sm">Tambahkan minimal 1 bahan ke daftar pengiriman sebelum melanjutkan.</span>
                  </div>
                )}
                {s.hasError && (
                  <div id="stock-warning" role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-label-sm">Stok Gudang Tidak Mencukupi</span>
                      <span className="font-body text-body-sm">{s.warningText}</span>
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <button id="submit-shipment-btn" type="button" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed" disabled={!s.canSubmit} onClick={s.submit}>
                    <span className="font-label text-label-lg">{s.submitting ? 'Memproses...' : 'Buat Pengiriman'}</span>
                  </button>
                  <Link to="/admin/pengiriman" className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container">
                    <span className="font-label text-label-lg">Batal</span>
                  </Link>
                </div>
              </aside>
            </>
          )}
        </main>
      </AdminMobileLayout>
      <TambahBahanModalMobile m={s.modal} />
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
