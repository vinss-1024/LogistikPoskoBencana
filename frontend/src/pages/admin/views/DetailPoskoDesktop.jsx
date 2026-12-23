import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import DoubleConfirmModal from '../../../components/DoubleConfirmModal';

export default function DetailPoskoDesktop({ s }) {
  const isAktif = s.originalStatus === 'aktif';
  return (
    <>
      <AdminLayout
        left={
          <>
            <Link to="/admin/posko" className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span className="font-body text-body-md">Daftar Posko</span>
            </Link>
            <span className="text-light-outline">/</span>
            <span className="font-title text-title-md text-light-on-surface">
              {s.isNew ? 'Tambah Posko Baru' : (s.nama || 'Detail Posko')}
            </span>
          </>
        }
      >
        <main className="p-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                {s.isNew ? 'Tambah Posko Pengungsian' : 'Detail & Form Posko'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {s.isNew
                  ? 'Lengkapi informasi posko dan tentukan koordinat lokasi melalui Google Maps.'
                  : 'Perbarui informasi lokasi, koordinat peta, jumlah pengungsi, dan koordinator posko.'}
              </p>
            </div>
            {!s.isNew && !s.loading && !s.loadError && (
              <button
                id="toggle-posko-status-btn"
                type="button"
                disabled={s.saving}
                className={`inline-flex items-center gap-1.5 px-gutter-md py-2 rounded disabled:opacity-60 ${
                  isAktif
                    ? 'bg-light-error text-light-on-error hover:opacity-90'
                    : 'bg-success text-on-success hover:opacity-90'
                }`}
                onClick={s.toggleStatus}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isAktif ? 'block' : 'check_circle'}
                </span>
                <span className="font-label text-label-lg">
                  {isAktif ? 'Tutup Posko' : 'Aktifkan Posko'}
                </span>
              </button>
            )}
          </div>

          {s.loadError ? (
            <div role="alert" className="rounded-md border border-light-error bg-light-error-container text-light-on-error-container p-4 flex items-center justify-between gap-2">
              <span className="font-body text-body-md">{s.loadError}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={s.reload} className="px-3 py-1.5 rounded border border-light-error font-label text-label-sm">
                  Muat Ulang
                </button>
                <Link to="/admin/posko" className="px-3 py-1.5 rounded bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface">
                  Kembali
                </Link>
              </div>
            </div>
          ) : s.loading ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex items-center justify-center gap-2 text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[20px] animate-spin text-light-primary" aria-hidden="true">progress_activity</span>
              <span className="font-body text-body-md">Memuat data posko...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">Informasi Posko</h2>
                {s.formError && (
                  <div role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                    <span className="font-body text-body-sm">{s.formError}</span>
                  </div>
                )}
                <form className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md" onSubmit={(e) => e.preventDefault()}>
                  <label className="md:col-span-2 flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Nama Posko</span>
                    <input id="input-nama-posko" type="text" placeholder="Contoh: Posko Balai Desa Sukamaju" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.nama} onChange={(e) => s.setNama(e.target.value)} />
                  </label>
                  <label className="md:col-span-2 flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Alamat Lengkap</span>
                    <input id="input-alamat-posko" type="text" placeholder="Contoh: Jl. Raya Sukamaju No. 10" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.alamat} onChange={(e) => s.setAlamat(e.target.value)} />
                  </label>
                  <label className="md:col-span-2 flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Desa / Kecamatan</span>
                    <input id="input-wilayah-posko" type="text" placeholder="Contoh: Sukamaju / Cugenang" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.wilayah} onChange={(e) => s.setWilayah(e.target.value)} />
                  </label>
                  <div className="md:col-span-2 rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label text-label-lg text-light-on-surface">Koordinat Lokasi (Google Maps)</span>
                      {s.lat && s.lng && (
                        <a
                          href={s.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-light-primary hover:underline"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">location_on</span>
                          <span className="font-mono text-mono-sm tabular-nums">{`${s.lat}, ${s.lng}`}</span>
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>
                        </a>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => s.setCoordMode('picker')}
                        className={`px-3 py-2 rounded border text-left transition-colors duration-state-change ${
                          s.coordMode === 'picker'
                            ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        <span className="font-label text-label-sm block">1. Pilih Titik via Google Maps</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => s.setCoordMode('paste')}
                        className={`px-3 py-2 rounded border text-left transition-colors duration-state-change ${
                          s.coordMode === 'paste'
                            ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        <span className="font-label text-label-sm block">2. Paste Link Google Maps</span>
                      </button>
                    </div>

                    {s.coordMode === 'picker' && (
                      <div className="flex flex-col gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={s.pickerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">map</span>
                            <span className="font-label text-label-sm">Buka Google Maps</span>
                            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
                          </a>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            Pilih titik lokasi posko di Google Maps, salin URL dari address bar, lalu tempel di bawah.
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        id="input-gmaps-link"
                        type="url"
                        value={s.mapsLink}
                        onChange={(e) => s.applyMapsLink(e.target.value)}
                        placeholder="https://www.google.com/maps/@-6.816500,107.112300,17z atau ?q=-6.816500,107.112300"
                        className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                      <button
                        type="button"
                        onClick={s.handleExtractClick}
                        className="px-3 py-2 rounded border border-light-primary text-light-primary hover:bg-light-surface-container shrink-0"
                      >
                        <span className="font-label text-label-sm">Ambil Koordinat</span>
                      </button>
                    </div>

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
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Jumlah Pengungsi (jiwa)</span>
                    <input id="input-pengungsi" type="number" min="0" placeholder="0" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums" value={s.jiwa} onChange={(e) => s.setJiwa(e.target.value)} />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Status Posko</span>
                    <select disabled={s.isNew} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface disabled:opacity-60" value={s.status} onChange={(e) => s.setStatus(e.target.value)}>
                      <option value="aktif">aktif</option>
                      <option value="ditutup">ditutup</option>
                    </select>
                  </label>
                  <label className="md:col-span-2 flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Koordinator Posko</span>
                    <select className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface" value={s.idKoordinator} onChange={(e) => s.setIdKoordinator(e.target.value)}>
                      {s.koordinatorList.length === 0 ? (
                        <option value="">Belum ada user koordinator aktif</option>
                      ) : (
                        s.koordinatorList.map((k) => (
                          <option key={k.id_user} value={String(k.id_user)}>
                            {`${k.nama}${k.no_hp ? ` (${k.no_hp})` : ''}`}
                          </option>
                        ))
                      )}
                    </select>
                  </label>
                  <div className="md:col-span-2 flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                    <Link to="/admin/posko" className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container">
                      <span className="font-label text-label-lg">Batal</span>
                    </Link>
                    <button id="save-posko-btn" type="button" disabled={s.saving} className="px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60" onClick={s.save}>
                      <span className="font-label text-label-lg">
                        {s.saving ? 'Menyimpan...' : s.isNew ? 'Simpan Posko' : 'Simpan Perubahan'}
                      </span>
                    </button>
                  </div>
                </form>
              </section>
              <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-md text-light-on-surface">Pratinjau Koordinat Lokasi</h2>
                <div className="min-h-64 rounded border border-light-outline-variant bg-light-surface-container flex flex-col items-center justify-center text-center p-gutter-md gap-gutter-sm">
                  <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">pin_drop</span>
                  </div>
                  <span className="font-title text-title-md text-light-on-surface">{s.nama || 'Posko Baru'}</span>
                  {s.lat && s.lng ? (
                    <a
                      href={s.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-primary bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container transition-colors duration-state-change"
                    >
                      <span className="font-mono text-mono-sm tabular-nums">{`${s.lat}, ${s.lng}`}</span>
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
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
                  <span>{`Koordinator dipilih: ${s.koordinatorNama}`}</span>
                </div>
              </aside>
            </div>
          )}

          {s.feedback && (
            <div id="action-feedback" className="rounded-md border border-light-secondary bg-light-secondary-container text-light-on-secondary-container px-4 py-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
              <span id="action-feedback-text" className="font-body text-body-md">{s.feedback}</span>
            </div>
          )}
        </main>
      </AdminLayout>
      <DoubleConfirmModal dc={s.dc} size="md" />
    </>
  );
}
