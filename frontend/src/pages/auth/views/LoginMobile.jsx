export default function LoginMobile({ s }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-6">
      <main className="w-full max-w-sm flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">local_shipping</span>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">PoskoLogistik</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant text-balance">Sistem Pengelolaan Stok & Distribusi Bantuan Posko</p>
          </div>
        </div>
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface">Masuk ke Akun Anda</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">Gunakan akun Admin, Pengirim, atau Koordinator Posko.</p>
          </div>
          {s.error && (
            <div id="login-error" role="alert" className="rounded border border-light-error bg-light-error-container text-light-on-error-container p-3 flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm">Gagal Masuk</span>
                <span id="login-error-text" className="font-body text-body-sm">{s.error}</span>
              </div>
            </div>
          )}
          <form id="login-form" className="flex flex-col gap-4" noValidate="" onSubmit={s.submit}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Email</span>
              <input id="email" type="email" autoComplete="email" placeholder="Masukkan email" disabled={s.loading} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary disabled:opacity-60" value={s.email} onChange={(e) => s.setEmail(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Kata Sandi</span>
              <input id="password" type="password" autoComplete="current-password" placeholder="Masukkan kata sandi" disabled={s.loading} className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary disabled:opacity-60" value={s.pass} onChange={(e) => s.setPass(e.target.value)} />
            </label>
            <button type="submit" disabled={s.loading} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed">
              <span className="font-label text-label-lg">{s.loading ? 'Memproses...' : 'Masuk'}</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
