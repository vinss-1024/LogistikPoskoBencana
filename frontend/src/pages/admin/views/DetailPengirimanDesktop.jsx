import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import { FOTO_BUKTI_ADMIN } from '../../../data/assets';

export default function DetailPengirimanDesktop({ d }) {
  return (
    <>
      <AdminLayout
        left={
          <>
        <Link to="/admin/pengiriman" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          <span className="font-body text-body-md">Daftar Pengiriman</span>
        </Link>
        <span className="text-light-outline">/</span>
        <span className="font-mono text-mono-sm text-light-primary">{'#' + d.kode}</span>
          </>
        }
      >
      <main className="p-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-light-on-surface">{`Detail Pengiriman ${'#' + d.kode}`}</h1>
              <StatusBadge status={d.status} className="px-2.5 py-1" />
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">{`${d.posko + ' (' + d.kecamatan + ')'} • Dikirim ${d.tanggal} oleh ${d.pengirim}`}</p>
          </div>
        </div>
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Posko Tujuan</span>
            <span className="font-label text-label-lg text-light-on-surface">{d.posko + ' (' + d.kecamatan + ')'}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Admin Pembuat</span>
            <span className="font-body text-body-md text-light-on-surface">Rina Kusuma</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Pengirim Ditugaskan</span>
            <span className="font-body text-body-md text-light-on-surface">{d.pengirim}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Status Pengiriman</span>
            <div>
              <StatusBadge status={d.status} className="px-2.5 py-0.5" />
            </div>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Dibuat</span>
            <span className="font-body text-body-md text-light-on-surface tabular-nums">{d.dibuat}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Pengirim Berangkat</span>
            <span className="font-body text-body-md text-light-on-surface tabular-nums">{d.berangkat || '—'}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Bantuan Tiba</span>
            <span className="font-body text-body-md text-light-on-surface tabular-nums">{d.tiba || '—'}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Catatan Pengiriman</span>
            <span className="font-body text-body-sm text-light-on-surface">{d.catatan || '—'}</span>
          </div>
        </section>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
              <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">Daftar Bahan & Hasil Konfirmasi Koordinator</h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">{`Koordinator: ${d.koordinator}`}</span>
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
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {d.items.map((it) => {
              const done = it.terima !== null;
              const sel = done ? it.terima - it.kirim : 0;
              const bad = done && sel !== 0;
              return (
                <tr key={it.nama} className={bad ? 'bg-light-error-container' : undefined}>
                  <td className="px-gutter-md py-3.5">
                    <span className={bad ? 'font-label text-label-lg text-light-on-error-container' : 'font-body text-body-md text-light-on-surface'}>{it.nama}</span>
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <span className={`font-body text-body-md ${bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums`}>{it.kirim} {it.unit}</span>
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <span className={`font-body text-body-md ${bad ? 'text-light-on-error-container' : 'text-light-on-surface'} tabular-nums`}>{done ? `${it.terima} ${it.unit}` : '—'}</span>
                  </td>
                  <td className="px-gutter-md py-3.5">
                    <span className={`font-label text-label-sm ${!done ? 'text-light-on-surface-variant' : bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums`}>
                      {!done ? '—' : sel === 0 ? '0 (Sesuai)' : `${sel} ${it.unit}`}
                    </span>
                  </td>
                </tr>
              );
            })}
                  </tbody>
                </table>
              </div>
            </div>
            {d.status === 'ada_selisih' && (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">Catatan Selisih dari Koordinator</h2>
                <div className="rounded border border-light-error bg-light-error-container p-3 text-light-on-error-container">
                  <p className="font-body text-body-md">{'"' + d.catatanSelisih + '"'}</p>
                </div>
              </div>
            )}
          </section>
          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
            {d.foto && (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-md text-light-on-surface">Bukti Pengiriman</h2>
                <ProofImage src={FOTO_BUKTI_ADMIN} alt="Foto bukti pengiriman" className="w-full h-48 object-cover rounded border border-light-outline-variant" />
                <div className="flex flex-col gap-2 pt-1 border-t border-light-outline-variant">
                  <div className="flex justify-between gap-2">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Upload</span>
                    <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.foto?.waktu}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Latitude / Longitude</span>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{d.foto?.latlng}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 pt-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Keterangan Pengiriman</span>
                    <span className="font-body text-body-sm text-light-on-surface">{'"' + d.foto?.keterangan + '"'}</span>
                  </div>
                </div>
              </div>
            )}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">Progres Status Pengiriman</h2>
                <StatusBadge status={d.status} className="px-2 py-0.5" />
              </div>
              <StatusStepper status={d.status} times={d.times} size="sm" minWidth={340} hint />
            </div>
          </aside>
        </div>
      </main>
      </AdminLayout>

    </>
  );
}
