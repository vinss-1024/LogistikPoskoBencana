import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';
import { labelBahan } from '../../../data/stok';
import TambahBahanModal from '../../../components/TambahBahanModal';
import { stokBadge } from '../buatPengirimanUtils';

export default function BuatPengirimanDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
            <Link to="/admin/pengiriman" className="text-light-on-surface-variant hover:text-light-on-surface">
              <span className="font-body text-body-md">Pengiriman</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-title text-title-md text-light-on-surface">Buat Pengiriman</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Buat Pengiriman Baru</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Stok gudang otomatis berkurang saat pengiriman dibuat. Pengiriman dicegah jika stok tidak mencukupi.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Posko Tujuan</span>
                  <select id="select-posko" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.posko} onChange={(e) => s.setPosko(e.target.value)}>
                    {s.poskoList.map((p) => (
                      <option key={p.slug} value={p.nama}>{`${p.nama} (Koord: ${p.koordinator})`}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Pilih Pengirim</span>
                  <select id="select-pengirim" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.pengirim} onChange={(e) => s.setPengirim(e.target.value)}>
                    {s.pengirimList.map((nama) => (
                      <option key={nama} value={nama}>{nama}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-light-on-surface">Daftar Bahan yang Dikirim</h2>
                  <button id="add-item-btn" type="button" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-surface-container transition-colors duration-state-change" onClick={s.openModal}>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    <span className="font-label text-label-sm">Tambah Bahan</span>
                  </button>
                </div>
                <div id="items-container" className="flex flex-col gap-gutter-sm">
                  {s.isEmpty ? (
                    <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-low p-gutter-lg text-center flex flex-col items-center gap-1.5">
                      <span className="material-symbols-outlined text-[24px] text-light-on-surface-variant" aria-hidden="true">inventory_2</span>
                      <span className="font-label text-label-lg text-light-on-surface">Daftar bahan masih kosong</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Klik tombol "Tambah Bahan" di atas untuk menambahkan barang yang akan dikirim.
                      </span>
                    </div>
                  ) : (
                    s.items.map((it) => {
                      const b = s.bahanList.find((x) => x.nama === it.bahan) || s.bahanList[0];
                      const qty = parseInt(it.qty || '0', 10);
                      const totalReq = s.totalByBahan[it.bahan] || 0;
                      const bad = !b || !Number.isFinite(qty) || qty <= 0 || totalReq > b.stok;
                      return (
                        <div key={it.id} className={`grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end p-3 rounded border ${bad ? 'border-light-error bg-light-error-container' : 'border-light-outline-variant bg-light-surface-container-low'}`}>
                          <label className="md:col-span-5 flex flex-col gap-1">
                            <span className={`font-label text-label-sm ${bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Bahan (Stok Gudang)</span>
                            <select value={it.bahan} onChange={(e) => s.updateItem(it.id, { bahan: e.target.value })} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface">
                              {s.bahanList.map((o) => <option key={o.nama} value={o.nama}>{labelBahan(o)}</option>)}
                            </select>
                          </label>
                          <label className="md:col-span-3 flex flex-col gap-1">
                            <span className={`font-label text-label-sm ${bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'}`}>Jumlah Kirim</span>
                            <input type="number" min="1" value={it.qty} onChange={(e) => s.updateItem(it.id, { qty: e.target.value })} className={`w-full rounded border ${bad ? 'border-light-error' : 'border-light-outline-variant'} bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums`} />
                          </label>
                          <div className="md:col-span-3 flex items-center justify-end pb-2">
                            <span className={bad ? 'font-label text-label-sm text-light-on-error-container' : 'font-body text-body-sm text-success'}>
                              {b ? stokBadge(it, b, totalReq, bad) : 'Tidak ditemukan'}
                            </span>
                          </div>
                          <div className="md:col-span-1 flex justify-end pb-0.5">
                            <button
                              type="button"
                              aria-label={`Hapus ${it.bahan}`}
                              title="Hapus dari daftar pengiriman"
                              onClick={() => s.removeItem(it.id)}
                              className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
            <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">Ringkasan Pengiriman</h2>
              <div className="flex flex-col gap-2 py-3 border-y border-light-outline-variant">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">Posko Tujuan</span>
                  <span id="summary-posko" className="font-label text-label-lg text-light-on-surface">{s.posko}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">Pengirim</span>
                  <span id="summary-pengirim" className="font-label text-label-lg text-light-on-surface">{s.pengirim}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">Total Jenis Bahan</span>
                  <span id="summary-count" className="font-label text-label-lg text-light-on-surface tabular-nums">{`${s.items.length} bahan`}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">Status Awal</span>
                  <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container">direncanakan</span>
                </div>
              </div>
              {s.isEmpty && (
                <div role="status" className="rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant p-3 flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">info</span>
                  <span className="font-body text-body-sm">Tambahkan minimal 1 bahan ke daftar pengiriman sebelum melanjutkan.</span>
                </div>
              )}
              {s.hasError && (
                <div id="stock-warning" role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm">Stok Gudang Tidak Mencukupi</span>
                    <span className="font-body text-body-sm">{s.warningText}</span>
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-gutter-sm">
                <button id="submit-shipment-btn" type="button" className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:cursor-not-allowed" disabled={!s.canSubmit} onClick={s.submit}>
                  <span className="font-label text-label-lg">Buat Pengiriman</span>
                </button>
                <Link to="/admin/pengiriman" className="w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change">
                  <span className="font-label text-label-lg">Batal</span>
                </Link>
              </div>
            </aside>
          </div>
        </main>
      </AdminLayout>
      <TambahBahanModal m={s.modal} />
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
