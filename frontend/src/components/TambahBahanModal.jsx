import { formatBahanOptionLabel } from '../utils/format';

/** Popup "Tambah Bahan ke Pengiriman". `m` berasal dari halaman Buat Pengiriman. */
export default function TambahBahanModal({ m }) {
  if (!m.open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="fixed inset-0 z-50 bg-light-scrim/20 flex items-center justify-center p-page-margin">
      <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col">
        <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h2 id="modal-title" className="font-headline text-headline-md text-light-on-surface">Tambah Bahan ke Pengiriman</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Pilih bahan dari stok gudang dan tentukan jumlah kirim.</p>
          </div>
          <button aria-label="Tutup modal" className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change" type="button" onClick={m.onClose}>
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>
        <form className="p-gutter-lg flex flex-col gap-gutter-md" onSubmit={(e) => e.preventDefault()}>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Kategori Bantuan</span>
            <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={m.kategori} onChange={(e) => m.setKategori(e.target.value)}>
              <option value="semua">Semua Kategori</option>
              {m.kategoriList.map((k) => (
                <option key={k.id_kategori ?? k} value={String(k.id_kategori ?? k)}>{k.nama_kategori ?? k}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Pilih Bahan Bantuan</span>
            <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={String(m.bahanId)} onChange={(e) => m.setBahanId(e.target.value)}>
              {m.options.length === 0 ? (
                <option value="">Tidak ada bahan tersedia</option>
              ) : (
                m.options.map((b) => (
                  <option key={b.id_bahan} value={String(b.id_bahan)}>{formatBahanOptionLabel(b, '(Stok Rendah)')}</option>
                ))
              )}
            </select>
          </label>
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 grid grid-cols-3 gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-sm text-light-on-surface-variant">Stok Tersedia</span>
              <span className="font-label text-label-lg text-light-on-surface tabular-nums">{m.stokText}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-sm text-light-on-surface-variant">Lokasi Gudang</span>
              <span className="font-body text-body-sm text-light-on-surface">{m.lokasi}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-sm text-light-on-surface-variant">Sisa Setelah Kirim</span>
              <span className={`font-label text-label-lg tabular-nums ${m.err ? 'text-light-error' : 'text-success'}`}>{m.sisaText}</span>
            </div>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Jumlah Dikirim</span>
            <input type="number" min="1" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={m.qty} onChange={(e) => m.setQty(e.target.value)} />
          </label>
          {m.err && (
            <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">error</span>
              <span className="font-body text-body-sm">{m.errText}</span>
            </div>
          )}
        </form>
        <footer className="px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-end gap-gutter-sm rounded-b-md">
          <button className="px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change" type="button" onClick={m.onClose}>
            <span className="font-label text-label-lg">Batal</span>
          </button>
          <button className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed" type="button" onClick={m.onAdd} disabled={m.err}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span className="font-label text-label-lg">Tambahkan Bahan</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
