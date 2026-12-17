import AdminLayout from '../../../layouts/AdminLayout';

export default function BahanStokDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
            <span className="font-title text-title-md text-light-on-surface">Bahan dan Stok Gudang</span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Pengelolaan Bahan, Kategori & Stok Gudang</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Kelola kategori bantuan, detail bahan, jumlah stok tersedia, dan lokasi penyimpanan gudang.
              </p>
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-light-on-surface">Kategori Bantuan</h2>
              <div className="flex flex-wrap gap-gutter-sm">
                {s.kategoriList.map((k, idx) => (
                  <span
                    key={k}
                    className={`font-label text-label-sm px-3 py-1 rounded-full ${
                      idx === 0
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container text-light-on-surface'
                    }`}
                  >
                    {k}
                  </span>
                ))}
              </div>
              <form className="flex gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant" onSubmit={s.addKategori}>
                <input
                  type="text"
                  value={s.newKategori}
                  onChange={(e) => s.setNewKategori(e.target.value)}
                  placeholder="Nama kategori baru..."
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-sm text-light-on-surface"
                />
                <button type="submit" className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container">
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
            <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  {s.editingKode ? `Atur Stok Bahan (${s.editingKode})` : 'Tambah Bahan / Atur Stok Gudang'}
                </h2>
                {s.editingKode && (
                  <button type="button" onClick={s.cancelEdit} className="text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm underline">
                    Batal Edit
                  </button>
                )}
              </div>
              {s.formError && (
                <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                  <span className="font-body text-body-sm">{s.formError}</span>
                </div>
              )}
              <form className="grid grid-cols-1 md:grid-cols-6 gap-gutter-sm items-end" onSubmit={s.handleSaveBahan} noValidate>
                <label className="md:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Kategori</span>
                  <select
                    value={s.kategori}
                    onChange={(e) => s.setKategori(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                  >
                    {s.kategoriList.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <label className="md:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Nama Bahan</span>
                  <input
                    type="text"
                    placeholder="Contoh: Beras"
                    value={s.nama}
                    onChange={(e) => s.setNama(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                  />
                </label>
                <label className="md:col-span-1 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Satuan</span>
                  <input
                    type="text"
                    placeholder="kg / dus"
                    value={s.unit}
                    onChange={(e) => s.setUnit(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                  />
                </label>
                <label className="md:col-span-1 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Stok</span>
                  <input
                    type="number"
                    min="0"
                    value={s.stok}
                    onChange={(e) => s.setStok(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface tabular-nums"
                  />
                </label>
                <label className="md:col-span-3 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Lokasi Gudang</span>
                  <select
                    value={s.lokasi}
                    onChange={(e) => s.setLokasi(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                  >
                    {s.lokasiOptions.map((lok) => (
                      <option key={lok} value={lok}>{lok}</option>
                    ))}
                  </select>
                </label>
                <label className="md:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">Keterangan</span>
                  <input
                    type="text"
                    placeholder="Opsional"
                    value={s.keterangan}
                    onChange={(e) => s.setKeterangan(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm text-light-on-surface"
                  />
                </label>
                <div className="md:col-span-1">
                  <button type="submit" className="w-full px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
                    <span className="font-label text-label-lg">Simpan</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
            <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Bahan & Ketersediaan Stok</h2>
              <label className="relative flex items-center w-64">
                <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
                <input
                  type="search"
                  value={s.q}
                  onChange={(e) => s.setQ(e.target.value)}
                  placeholder="Cari bahan atau lokasi..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-1.5 text-body-sm text-light-on-surface"
                />
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Kategori</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Nama Bahan</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Stok Tersedia</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Satuan</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Lokasi Gudang</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Keterangan</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Status</span>
                    </th>
                    <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                      <span className="font-label text-label-sm uppercase">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {s.rows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                        Tidak ada bahan yang sesuai dengan pencarian.
                      </td>
                    </tr>
                  ) : (
                    s.rows.map((b) => {
                      const low = b.stok < s.stokRendah;
                      return (
                        <tr key={b.kode} className={low ? 'bg-warning-container' : undefined}>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-body text-body-sm ${low ? 'text-on-warning-container' : 'text-light-on-surface-variant'}`}>{b.kategori}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-label text-label-lg ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{b.nama}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-label text-label-lg tabular-nums ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{b.stok}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-body text-body-md ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{b.unit}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-body text-body-md ${low ? 'text-on-warning-container' : 'text-light-on-surface'}`}>{b.lokasi}</span>
                          </td>
                          <td className="px-gutter-md py-3.5">
                            <span className={`font-body text-body-sm ${low ? 'text-on-warning-container' : 'text-light-on-surface-variant'}`}>{b.keterangan || '—'}</span>
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            {low ? (
                              <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-light-surface-container-lowest text-on-warning-container">Stok Rendah</span>
                            ) : (
                              <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-success-container text-on-success-container">Aman</span>
                            )}
                          </td>
                          <td className="px-gutter-md py-3.5 text-right">
                            <button type="button" onClick={() => s.startEdit(b)} className="text-light-primary hover:underline">
                              <span className="font-label text-label-sm">Edit</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </AdminLayout>
    </>
  );
}
