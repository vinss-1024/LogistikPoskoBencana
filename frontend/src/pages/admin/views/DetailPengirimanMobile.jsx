import { Link } from 'react-router-dom';
import AdminMobileLayout, { MenuButton } from '../../../layouts/AdminMobileLayout';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import { FOTO_BUKTI_ADMIN } from '../../../data/assets';

export default function DetailPengirimanMobile({ d }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
        <Link to="/admin/pengiriman" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
          <span className="font-body text-body-md">Daftar Pengiriman</span>
        </Link>
        <span className="text-light-outline">/</span>
        <span className="font-mono text-mono-sm text-light-primary">{'#' + d.kode}</span>
          </>
        }
      >
      <main className="p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-headline text-headline-md text-light-on-surface">{`Detail Pengiriman ${'#' + d.kode}`}</h1>
            <StatusBadge status={d.status} className="px-2.5 py-0.5" />
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">{`${d.posko + ' (' + d.kecamatan + ')'} • Dikirim ${d.tanggal} oleh ${d.pengirim}`}</p>
        </div>
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-2 gap-3">
          <div className="col-span-2 flex flex-col gap-0.5">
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
            <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Dibuat</span>
            <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.dibuat}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Berangkat</span>
            <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.berangkat || '—'}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Bantuan Tiba</span>
            <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.tiba || '—'}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Status</span>
            <div>
              <StatusBadge status={d.status} className="px-2 py-0.5" />
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-0.5 pt-2 border-t border-light-outline-variant">
            <span className="font-label text-label-sm text-light-on-surface-variant">Catatan Pengiriman</span>
            <span className="font-body text-body-sm text-light-on-surface">{d.catatan || '—'}</span>
          </div>
        </section>
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
          <div className="p-4 border-b border-light-outline-variant flex flex-col gap-0.5">
            <h2 className="font-title text-title-md text-light-on-surface">Daftar Bahan & Hasil Konfirmasi</h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">{`Koordinator: ${d.koordinator}`}</span>
          </div>
          <div className="divide-y divide-light-outline-variant">
            {d.items.map((it) => {
          const done = it.terima !== null;
          const sel = done ? it.terima - it.kirim : 0;
          const bad = done && sel !== 0;
          return (
            <div key={it.nama} className={`p-3.5 flex items-center justify-between gap-2${bad ? ' bg-light-error-container' : ''}`}>
              <div className="flex flex-col">
                <span className={`font-label text-label-lg ${bad ? 'text-light-on-error-container' : 'text-light-on-surface'}`}>{it.nama}</span>
                <span className={`font-body text-body-sm ${bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'} tabular-nums`}>
                  Dikirim: {it.kirim} {it.unit} • Diterima: {done ? `${it.terima} ${it.unit}` : '—'}
                </span>
              </div>
              <span className={`font-label text-label-sm ${!done ? 'text-light-on-surface-variant' : bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums shrink-0`}>
                {!done ? '—' : sel === 0 ? '0 (Sesuai)' : `${sel} ${it.unit}`}
              </span>
            </div>
          );
        })}
          </div>
        </section>
        {d.status === 'ada_selisih' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Catatan Selisih dari Koordinator</h2>
            <div className="rounded border border-light-error bg-light-error-container p-3 text-light-on-error-container">
              <p className="font-body text-body-sm">{'"' + d.catatanSelisih + '"'}</p>
            </div>
          </section>
        )}
        {d.foto && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <h2 className="font-title text-title-md text-light-on-surface">Bukti Pengiriman</h2>
            <ProofImage src={FOTO_BUKTI_ADMIN} alt="Foto bukti pengiriman" className="w-full h-44 object-cover rounded border border-light-outline-variant" />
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
          </section>
        )}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Progres Status Pengiriman</h2>
            <StatusBadge status={d.status} className="px-2 py-0.5" />
          </div>
          <StatusStepper status={d.status} times={d.times} size="sm" minWidth={420} hint />
        </section>
      </main>
      </AdminMobileLayout>

    </>
  );
}
