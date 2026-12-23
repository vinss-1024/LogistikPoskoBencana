import { Link } from 'react-router-dom';
import AdminMobileLayout from '../../../layouts/AdminMobileLayout';
import StatusBadge from '../../../components/StatusBadge';
import StatusStepper from '../../../components/StatusStepper';
import ProofImage from '../../../components/ProofImage';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';

export default function DetailPengirimanMobile({ s }) {
  const { d } = s;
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
            <span className="font-mono text-mono-sm text-light-primary">{`#${s.id}`}</span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          {s.error ? (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 flex flex-col gap-2">
              <span className="font-body text-body-sm">{s.error}</span>
              <button type="button" onClick={s.reload} className="self-start px-3 py-1 rounded border border-light-error font-label text-label-sm">
                Muat Ulang
              </button>
            </div>
          ) : s.loading || !d ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 text-center font-body text-body-sm text-light-on-surface-variant">
              Memuat detail pengiriman...
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-headline-md text-light-on-surface">{`Detail Pengiriman #${d.id_pengiriman}`}</h1>
                  <StatusBadge status={d.status} className="px-2.5 py-0.5" />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {`${d.nama_posko}${d.desa_kecamatan ? ` (${d.desa_kecamatan})` : ''} • ${d.tanggalLabel} • ${d.nama_pengirim}`}
                </p>
              </div>

              {d.status === 'direncanakan' && (
                <button
                  type="button"
                  disabled={s.cancelling}
                  onClick={s.askCancel}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-error text-light-on-error hover:opacity-90 disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cancel</span>
                  <span className="font-label text-label-lg">{s.cancelling ? 'Membatalkan...' : 'Batalkan Pengiriman'}</span>
                </button>
              )}

              {s.actionError && (
                <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-3 text-body-sm">
                  {s.actionError}
                </div>
              )}

              {s.feedback && (
                <div role="status" className="rounded-md border border-light-secondary bg-light-secondary-container text-light-on-secondary-container px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-body text-body-sm">{s.feedback}</span>
                  <button type="button" onClick={s.clearFeedback} className="p-1 rounded">
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>
              )}

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-2 gap-3">
                <div className="col-span-2 flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Posko Tujuan</span>
                  <span className="font-label text-label-lg text-light-on-surface">
                    {`${d.nama_posko}${d.desa_kecamatan ? ` (${d.desa_kecamatan})` : ''}`}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Admin Pembuat</span>
                  <span className="font-body text-body-md text-light-on-surface">{d.nama_admin}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Pengirim</span>
                  <span className="font-body text-body-md text-light-on-surface">{d.nama_pengirim}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Waktu Dibuat</span>
                  <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.dibuatLabel}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Berangkat</span>
                  <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.berangkatLabel}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Bantuan Tiba</span>
                  <span className="font-body text-body-sm text-light-on-surface tabular-nums">{d.tibaLabel}</span>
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
                  <span className="font-body text-body-sm text-light-on-surface-variant">{`Koordinator: ${d.nama_koordinator}`}</span>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {d.items.map((it) => {
                    const done = it.jumlah_diterima !== null;
                    const sel = done ? it.jumlah_diterima - it.jumlah_dikirim : 0;
                    const bad = done && sel !== 0;
                    return (
                      <div key={it.id_detail_pengiriman} className={`p-3.5 flex items-center justify-between gap-2${bad ? ' bg-light-error-container' : ''}`}>
                        <div className="flex flex-col">
                          <span className={`font-label text-label-lg ${bad ? 'text-light-on-error-container' : 'text-light-on-surface'}`}>{it.nama_bahan}</span>
                          <span className={`font-body text-body-sm ${bad ? 'text-light-on-error-container' : 'text-light-on-surface-variant'} tabular-nums`}>
                            {`Dikirim: ${it.jumlah_dikirim} ${it.satuan} • Diterima: ${done ? `${it.jumlah_diterima} ${it.satuan}` : '—'}`}
                          </span>
                          {it.catatan_selisih && (
                            <span className="font-body text-body-sm text-light-on-error-container italic">{`"${it.catatan_selisih}"`}</span>
                          )}
                        </div>
                        <span className={`font-label text-label-sm ${!done ? 'text-light-on-surface-variant' : bad ? 'text-light-on-error-container' : 'text-success'} tabular-nums shrink-0`}>
                          {!done ? '—' : sel === 0 ? '0 (Sesuai)' : `${sel} ${it.satuan}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {d.konfirmasi && d.konfirmasi.catatan && (
                <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {d.status === 'ada_selisih' ? 'Catatan Selisih dari Koordinator' : 'Catatan Konfirmasi'}
                  </h2>
                  <div className={`rounded border p-3 ${d.status === 'ada_selisih' ? 'border-light-error bg-light-error-container text-light-on-error-container' : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'}`}>
                    <p className="font-body text-body-sm">{`"${d.konfirmasi.catatan}"`}</p>
                  </div>
                </section>
              )}

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">Bukti Pengiriman</h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">{`${d.bukti.length} foto`}</span>
                </div>
                {d.bukti.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">Belum ada foto bukti diunggah.</p>
                ) : (
                  d.bukti.map((b, idx) => (
                    <div key={b.id_bukti} className="flex flex-col gap-2 pb-3 border-b last:border-b-0 last:pb-0 border-light-outline-variant">
                      <a href={b.urlFoto} target="_blank" rel="noopener noreferrer">
                        <ProofImage src={b.urlFoto} alt={`Foto bukti #${idx + 1}`} className="w-full h-44 object-cover rounded border border-light-outline-variant" />
                      </a>
                      <div className="flex flex-col gap-1">
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">{`${b.waktuLabel} • ${b.latlng}`}</span>
                        {b.keterangan && <span className="font-body text-body-sm text-light-on-surface">{`"${b.keterangan}"`}</span>}
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">Progres Status Pengiriman</h2>
                  <StatusBadge status={d.status} className="px-2 py-0.5" />
                </div>
                <StatusStepper status={d.status} times={d.times} size="sm" minWidth={420} hint />
              </section>
            </>
          )}
        </main>
      </AdminMobileLayout>
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
