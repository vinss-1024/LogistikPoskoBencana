import { Link } from 'react-router-dom';
import AdminMobileLayout from '../../../layouts/AdminMobileLayout';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';

export default function DetailPoskoMobile({ s }) {
  return (
    <>
      <AdminMobileLayout
        left={
          <>
            <Link to="/admin/posko" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
              <span className="font-body text-body-md">Daftar Posko</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-title text-title-md text-light-on-surface truncate">
              {s.isNew ? 'Tambah Posko' : (s.nama || 'Detail Posko')}
            </span>
          </>
        }
      >
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {s.isNew ? 'Tambah Posko Pengungsian' : 'Detail & Form Posko'}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {s.isNew
                ? 'Lengkapi informasi posko dan tentukan koordinat lokasi melalui Google Maps.'
                : 'Perbarui informasi lokasi, koordinat peta, jumlah pengungsi, dan koordinator posko.'}
            </p>
          </div>
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3.5">
            <h2 className="font-title text-title-md text-light-on-surface">Informasi Posko</h2>
            {s.formError && (
              <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <span className="font-body text-body-sm">{s.formError}</span>
              </div>
            )}
            <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Nama Posko</span>
                <input id="input-nama-posko" type="text" placeholder="Contoh: Posko Melati" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.nama} onChange={(e) => s.setNama(e.target.value)} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Alamat Lengkap</span>
                <input id="input-alamat-posko" type="text" placeholder="Contoh: Jl. Raya Sukanagara No. 12" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.alamat} onChange={(e) => s.setAlamat(e.target.value)} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Desa / Kecamatan</span>
                <input id="input-wilayah-posko" type="text" placeholder="Contoh: Desa Sukamaju, Kec. Cianjur Selatan" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.wilayah} onChange={(e) => s.setWilayah(e.target.value)} />
              </label>
              <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Koordinat Google Maps</span>
                  {s.lat && s.lng && (
                    <a
                      href={s.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-light-primary hover:underline"
                    >
                      <span className="font-mono text-mono-sm tabular-nums">{`${s.lat}, ${s.lng}`}</span>
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>
                    </a>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => s.setCoordMode('picker')}
                    className={`px-2.5 py-2 rounded border text-left ${
                      s.coordMode === 'picker'
                        ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <span className="font-label text-label-sm block">1. Pilih di Maps</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => s.setCoordMode('paste')}
                    className={`px-2.5 py-2 rounded border text-left ${
                      s.coordMode === 'paste'
                        ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <span className="font-label text-label-sm block">2. Paste Link</span>
                  </button>
                </div>
                {s.coordMode === 'picker' && (
                  <div className="flex flex-col gap-1.5">
                    <a
                      href={s.pickerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">map</span>
                      <span className="font-label text-label-sm">Buka Google Maps</span>
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>
                    </a>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Pilih titik di Google Maps, salin link lokasi atau URL address bar, lalu tempel di bawah.
                    </span>
                  </div>
                )}
                <input
                  id="input-gmaps-link"
                  type="url"
                  value={s.mapsLink}
                  onChange={(e) => s.applyMapsLink(e.target.value)}
                  placeholder="https://www.google.com/maps?q=-7.094210,107.125400"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-sm text-light-on-surface"
                />
                <button
                  type="button"
                  onClick={s.handleExtractClick}
                  className="w-full px-3 py-2 rounded border border-light-primary text-light-primary hover:bg-light-surface-container"
                >
                  <span className="font-label text-label-sm">Ambil Koordinat dari Link</span>
                </button>
                {s.coordError && (
                  <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-2.5 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <span className="font-body text-body-sm">{s.coordError}</span>
                  </div>
                )}
                {s.coordSuccess && (
                  <div role="status" className="rounded border border-success bg-success-container text-on-success-container p-2.5 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">check_circle</span>
                    <span className="font-body text-body-sm">{s.coordSuccess}</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">Pengungsi (jiwa)</span>
                  <input id="input-pengungsi" type="number" min="0" placeholder="0" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums" value={s.jiwa} onChange={(e) => s.setJiwa(e.target.value)} />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">Status Posko</span>
                  <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.status} onChange={(e) => s.setStatus(e.target.value)}>
                    <option value="aktif">aktif</option>
                    <option value="tutup">tutup</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">Koordinator Posko</span>
                <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.koordinator} onChange={(e) => s.setKoordinator(e.target.value)}>
                  {s.koordinatorList.map((k) => (
                    <option key={k.nama} value={k.nama}>{`${k.nama} (${k.hp})`}</option>
                  ))}
                </select>
              </label>
              <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                <button id="save-posko-btn" type="button" className="w-full px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container" onClick={s.save}>
                  <span className="font-label text-label-lg">{s.isNew ? 'Simpan Posko' : 'Simpan Perubahan'}</span>
                </button>
                <Link to="/admin/posko" className="w-full text-center px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container">
                  <span className="font-label text-label-lg">Batal</span>
                </Link>
                {!s.isNew && (
                  <button id="delete-posko-btn" type="button" className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-error text-light-on-error hover:opacity-90" onClick={s.remove}>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                    <span className="font-label text-label-lg">Hapus Posko</span>
                  </button>
                )}
              </div>
            </form>
          </section>
          <aside className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
            <h2 className="font-title text-title-md text-light-on-surface">Pratinjau Koordinat Lokasi</h2>
            <div className="min-h-48 rounded border border-light-outline-variant bg-light-surface-container flex flex-col items-center justify-center text-center p-4 gap-2">
              <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">pin_drop</span>
              </div>
              <span className="font-title text-title-md text-light-on-surface">{s.nama || 'Posko Baru'}</span>
              {s.lat && s.lng ? (
                <a
                  href={s.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container"
                >
                  <span className="font-mono text-mono-sm tabular-nums">{`${s.lat}, ${s.lng}`}</span>
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>
                </a>
              ) : (
                <span className="font-body text-body-sm text-light-on-surface-variant">Belum ada koordinat dipilih</span>
              )}
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {s.wilayah || 'Pilih titik atau tempel link Google Maps untuk melihat tautan lokasi.'}
              </span>
            </div>
            <div className="flex flex-col gap-1 text-body-sm text-light-on-surface-variant">
              <span>{`Dibuat pada: ${s.dibuat}`}</span>
              <span>{`Koordinator aktif: ${s.koordinator}`}</span>
            </div>
          </aside>
          {s.feedback && (
            <div id="action-feedback" className="rounded-md border border-light-secondary bg-light-secondary-container text-light-on-secondary-container px-3.5 py-2.5 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
              <span id="action-feedback-text" className="font-body text-body-sm">{s.feedback}</span>
            </div>
          )}
        </main>
      </AdminMobileLayout>
      <DoubleConfirmModal dc={s.dc} size="sm" />
    </>
  );
}
