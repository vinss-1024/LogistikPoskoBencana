import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import StatusBadge from '../../../components/StatusBadge';

export default function DaftarPengirimanDesktop({ s }) {
  return (
    <>
      <AdminLayout
        left={
          <>
        <span className="font-title text-title-md text-light-on-surface">Daftar Pengiriman</span>
          </>
        }
      >
      <main className="p-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Daftar Pengiriman Bantuan</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">Kelola seluruh pengiriman dari gudang ke posko tujuan.</p>
          </div>
          <Link to="/admin/pengiriman/buat" className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span className="font-label text-label-lg">Buat Pengiriman</span>
          </Link>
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
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <label className="relative flex items-center">
            <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
            <input id="search-kode" type="search" placeholder="Cari kode pengiriman (contoh: #P001)..." className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.q} onChange={(e) => s.setQ(e.target.value)} />
          </label>
          <select id="filter-posko" aria-label="Filter Posko" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.posko} onChange={(e) => s.setPosko(e.target.value)}>
            <option value="">Semua Posko Tujuan</option>
            {s.poskoOptions.map((nama) => (
              <option key={nama} value={nama}>{nama}</option>
            ))}
          </select>
          <select id="filter-status" aria-label="Filter Status" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" value={s.status} onChange={(e) => s.setStatus(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="direncanakan">direncanakan</option>
            <option value="dalam_perjalanan">dalam_perjalanan</option>
            <option value="terkirim">terkirim</option>
            <option value="dikonfirmasi">dikonfirmasi</option>
            <option value="ada_selisih">ada_selisih</option>
          </select>
        </section>
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Kode Pengiriman</span>
                  </th>
                  <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Posko Tujuan</span>
                  </th>
                  <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Nama Pengirim</span>
                  </th>
                  <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Tanggal</span>
                  </th>
                  <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Jumlah Item</span>
                  </th>
                  <th scope="col" className="px-gutter-md py-3 text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Status</span>
                  </th>
                  <th scope="col" className="px-gutter-md py-3 text-right text-light-on-surface-variant">
                    <span className="font-label text-label-sm uppercase">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody id="shipment-tbody" className="divide-y divide-light-outline-variant">
                {s.rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">
                      Tidak ada pengiriman yang sesuai dengan pencarian atau filter.
                    </td>
                  </tr>
                ) : (
                  s.rows.map((p) => (
                    <tr key={p.kode} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                      <td className="px-gutter-md py-3.5">
                        <span className="font-mono text-mono-sm text-light-primary">{'#' + p.kode}</span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span className="font-body text-body-md text-light-on-surface">{p.posko}</span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span className="font-body text-body-md text-light-on-surface-variant">{p.pengirim}</span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">{p.tanggal}</span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <span className="font-body text-body-md text-light-on-surface tabular-nums">{p.ringkasBahan ?? p.items.length} bahan</span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <StatusBadge status={p.status} className="px-2.5 py-1" />
                      </td>
                      <td className="px-gutter-md py-3.5 text-right">
                        <Link to={`/admin/pengiriman/${p.kode}`} className="text-light-primary hover:underline">
                          <span className="font-label text-label-lg">Detail</span>
                        </Link>
                      </td>
                    </tr>
                  ))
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
