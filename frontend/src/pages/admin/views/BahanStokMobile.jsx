import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';

export default function BahanStokMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <MenuButton />
            <span className="font-title text-title-md text-light-on-surface truncate">Bahan & Stok Gudang</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">Pengelolaan Bahan, Kategori & Stok</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Kelola kategori bantuan, detail bahan, jumlah stok tersedia, dan lokasi penyimpanan gudang.
            </p>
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

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <h2 className="font-title text-title-md text-light-on-surface">Kategori Bantuan</h2>
            <div className="flex flex-wrap gap-2">
              {s.kategoriList.map((k, idx) => (
                <span
                  key={k.id_kategori}
                  className={`inline-flex items-center gap-1.5 font-label text-label-sm pl-3 pr-1.5 py-1 rounded-full ${
                    idx === 0
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-surface-container text-light-on-surface'
                  }`}
                >
                  <span>{k.nama_kategori}</span>
                  <button
                    type="button"
                    disabled={s.katSaving}
                    onClick={() => s.deleteKategori(k)}
                    aria-label={`Hapus kategori ${k.nama_kategori}`}
                    className="w-4 h-4 rounded-full inline-flex items-center justify-center hover:bg-light-error-container hover:text-light-on-error-container"
                  >
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">close</span>
                  </button>
                </span>
              ))}
            </div>
            <form className="flex gap-2 pt-2 border-t border-light-outline-variant" onSubmit={s.addKategori}>
              <input
                type="text"
                value={s.newKategori}
                onChange={(e) => s.setNewKategori(e.target.value)}
                placeholder="Nama kategori baru..."
                disabled={s.katSaving}
                className="flex-1 min-w-0 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
              />
              <button type="submit" disabled={s.katSaving} className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container shrink-0 disabled:opacity-60">
                <span className="font-label text-label-sm">Tambah</span>
              </button>
            </form>
            {s.katError && (
              <span role="alert" className="font-body text-body-sm text-light-error">{s.katError}</span>
            )}
            {s.katFeedback && (
              <span role="status" className="font-body text-body-sm text-success">{s.katFeedback}</span>
            )}
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                {s.editingId ? `Edit Bahan (#${s.editingId})` : 'Tambah Bahan / Atur Stok Gudang'}
              </h2>
              {s.editingId && (
                <button type="button" onClick={s.cancelEdit} className="text-light-on-surface-variant font-label text-label-sm underline">
                  Batal Edit
                </button>
              )}
            </div>
            {s.formError && (
              <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <span className="font-body text-body-sm">{s.formError}</span>
              </div>
            )}
            <form className="flex flex-col gap-3" onSubmit={s.handleSaveBahan} noValidate>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Kategori</span>
                <select
                  value={s.idKategori}
                  onChange={(e) => s.setIdKategori(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                >
                  {s.kategoriList.map((k) => (
                    <option key={k.id_kategori} value={String(k.id_kategori)}>{k.nama_kategori}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Nama Bahan</span>
                <input
                  type="text"
                  placeholder="Contoh: Beras Medium"
                  value={s.nama}
                  onChange={(e) => s.setNama(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Satuan</span>
                  <input
                    type="text"
                    placeholder="kg / dus"
                    value={s.satuan}
                    onChange={(e) => s.setSatuan(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Stok</span>
                  <input
                    type="number"
                    min="0"
                    value={s.stok}
                    onChange={(e) => s.setStok(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface tabular-nums"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Lokasi Gudang</span>
                <input
                  type="text"
                  list="lokasi-gudang-options-m"
                  placeholder="Gudang Utama - Rak A1"
                  value={s.lokasi}
                  onChange={(e) => s.setLokasi(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
                <datalist id="lokasi-gudang-options-m">
                  {s.lokasiOptions.map((lok) => (
                    <option key={lok} value={lok} />
                  ))}
                </datalist>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Keterangan</span>
                <input
                  type="text"
                  placeholder="Opsional"
                  value={s.keterangan}
                  onChange={(e) => s.setKeterangan(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                />
              </label>
              <button type="submit" disabled={s.savingBahan} className="w-full px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60">
                <span className="font-label text-label-lg">{s.savingBahan ? 'Menyimpan...' : 'Simpan'}</span>
              </button>
            </form>
          </section>

          <section className="flex flex-col gap-2.5">
            <h2 className="font-title text-title-md text-light-on-surface">Daftar Bahan & Ketersediaan Stok</h2>
            <label className="relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
              <input
                type="search"
                value={s.q}
                onChange={(e) => s.setQ(e.target.value)}
                placeholder="Cari bahan atau lokasi..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-sm text-light-on-surface"
              />
            </label>
            {s.loading ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Memuat daftar bahan...
              </div>
            ) : s.rows.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                Tidak ada bahan yang sesuai dengan pencarian.
              </div>
            ) : (
              s.rows.map((b) => {
                const low = b.jumlah_tersedia < s.stokRendah;
                return (
                  <article
                    key={b.id_bahan}
                    className={`${low ? 'bg-warning-container' : 'bg-light-surface-container-lowest'} border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-1.5`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-label text-label-lg ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{b.nama_bahan}</span>
                      {low ? (
                        <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest text-on-warning-container">Stok Rendah</span>
                      ) : (
                        <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">Aman</span>
                      )}
                    </div>
                    <span className={`font-body text-body-sm ${low ? 'text-on-warning-container' : 'text-light-on-surface-variant'}`}>
                      {`${b.nama_kategori}${b.keterangan ? ` • ${b.keterangan}` : ''}`}
                    </span>
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-light-outline-variant">
                      <span className={`font-body text-body-sm ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{b.lokasi_gudang || '—'}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`font-label text-label-lg tabular-nums ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{`${b.jumlah_tersedia} ${b.satuan}`}</span>
                        <button type="button" onClick={() => s.openQuickStok(b)} className="text-light-primary hover:underline">
                          <span className="font-label text-label-sm">Stok</span>
                        </button>
                        <button type="button" onClick={() => s.startEdit(b)} className="text-light-on-surface hover:underline">
                          <span className="font-label text-label-sm">Edit</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </main>
      </AdminMobileLayout>

      {s.quickStokItem && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-light-scrim/30 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col">
            <header className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <h3 className="font-title text-title-md text-light-on-surface">Update Stok Cepat</h3>
                <span className="font-body text-body-sm text-light-on-surface-variant">{`${s.quickStokItem.nama_bahan} (${s.quickStokItem.satuan})`}</span>
              </div>
              <button type="button" onClick={s.closeQuickStok} className="p-1 rounded hover:bg-light-surface-container">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>
            <form className="p-4 flex flex-col gap-3" onSubmit={s.saveQuickStok}>
              {s.quickError && (
                <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 text-body-sm">
                  {s.quickError}
                </div>
              )}
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">{`Jumlah Stok (${s.quickStokItem.satuan})`}</span>
                <input
                  type="number"
                  min="0"
                  value={s.quickJumlah}
                  onChange={(e) => s.setQuickJumlah(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Lokasi Gudang</span>
                <input
                  type="text"
                  list="lokasi-gudang-options-m"
                  value={s.quickLokasi}
                  onChange={(e) => s.setQuickLokasi(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface"
                />
              </label>
              <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
                <button type="button" onClick={s.closeQuickStok} className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface">
                  <span className="font-label text-label-sm">Batal</span>
                </button>
                <button type="submit" disabled={s.quickSaving} className="flex-1 px-4 py-2 rounded bg-light-primary text-light-on-primary disabled:opacity-60">
                  <span className="font-label text-label-sm">{s.quickSaving ? 'Menyimpan...' : 'Simpan Stok'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
