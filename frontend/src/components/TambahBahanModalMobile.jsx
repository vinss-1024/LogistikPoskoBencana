import { formatBahanOptionLabel } from '../utils/format';

/** Popup "Tambah Bahan ke Pengiriman" (Mobile). `m` berasal dari halaman Buat Pengiriman. */
export default function TambahBahanModalMobile({ m }) {
  if (!m.open) return null;
  return (
    <div id="tambah-bahan-modal" role="dialog" aria-modal="true" aria-labelledby="m-title" className="fixed inset-0 z-50 bg-light-scrim/30 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col">
        <header className="px-4 py-3.5 border-b border-light-outline-variant flex items-center justify-between gap-3">
          <h2 id="m-title" className="font-title text-title-md text-light-on-surface">Tambah Bahan ke Pengiriman</h2>
          <button type="button" aria-label="Tutup modal" className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container" onClick={m.onClose}>
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>
        <div className="p-4 flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">Kategori Bantuan</span>
            <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={m.kategori} onChange={(e) => m.setKategori(e.target.value)}>
              <option value="semua">Semua Kategori</option>
              {m.kategoriList.map((k) => (
                <option key={k.id_kategori ?? k} value={String(k.id_kategori ?? k)}>{k.nama_kategori ?? k}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">Pilih Bahan Bantuan</span>
            <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={String(m.bahanId)} onChange={(e) => m.setBahanId(e.target.value)}>
              {m.options.length === 0 ? (
                <option value="">Tidak ada bahan tersedia</option>
              ) : (
                m.options.map((b) => (
                  <option key={b.id_bahan} value={String(b.id_bahan)}>{formatBahanOptionLabel(b, '(Rendah)')}</option>
                ))
              )}
            </select>
          </label>
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 grid grid-cols-2 gap-3">
            <div className="flex flex-col">
              <span className="font-body text-body-sm text-light-on-surface-variant">Stok Tersedia</span>
              <span className="font-label text-label-lg text-light-on-surface tabular-nums">{m.stokText}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-body text-body-sm text-light-on-surface-variant">Sisa Setelah Kirim</span>
              <span className={`font-label text-label-lg tabular-nums ${m.err ? 'text-light-error' : 'text-success'}`}>{m.sisaText}</span>
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">Jumlah Dikirim</span>
            <input type="number" min="1" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums" value={m.qty} onChange={(e) => m.setQty(e.target.value)} />
          </label>
          {m.err && (
            <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">error</span>
              <span className="font-body text-body-sm">{m.errText}</span>
            </div>
          )}
        </div>
        <footer className="px-4 py-3 border-t border-light-outline-variant bg-light-surface-container-low flex items-center gap-2 rounded-b-md">
          <button type="button" className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface shrink-0" onClick={m.onClose}>
            <span className="font-label text-label-lg">Batal</span>
          </button>
          <button type="button" className="flex-1 px-3 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed" onClick={m.onAdd} disabled={m.err}>
            <span className="font-label text-label-lg">Tambahkan Bahan</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
