/**
 * Popup double confirmation (2 tahap): "Tahap 1 dari 2" → "Tahap 2 dari 2".
 * Dipakai oleh Buat Pengiriman, Form Posko, Tandai Terkirim, dan Konfirmasi Penerimaan.
 *
 * `dc` berasal dari hook useDoubleConfirm. `size`: 'md' (desktop) atau 'sm' (mobile).
 */
const SIZES = {
  md: {
    box: 'max-w-md',
    head: 'px-5 py-4 gap-3',
    body: 'p-5',
    foot: 'px-5 py-3.5',
    btn: 'px-4 py-2 font-label text-label-lg',
  },
  sm: {
    box: 'max-w-sm',
    head: 'px-4 py-3.5 gap-2',
    body: 'p-4',
    foot: 'px-4 py-3',
    btn: 'px-3.5 py-2 font-label text-label-md',
  },
};

export default function DoubleConfirmModal({ dc, size = 'md', confirmLabel = 'Konfirmasi Akhir' }) {
  if (!dc.open) return null;
  const z = SIZES[size];
  const { cfg, step } = dc;
  const risky = cfg.risk === 'error';
  const badgePad = size === 'md' ? 'px-2 py-0.5' : 'px-2 py-0.5';
  const footBase = `${z.foot} bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-end gap-2`;
  const ghost = `${z.btn} rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container`;
  const solid = risky
    ? `${z.btn} rounded bg-light-error text-light-on-error hover:opacity-90`
    : `${z.btn} rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dcm-title"
      className={`fixed inset-0 z-50 bg-light-scrim/30 flex items-center justify-center ${size === 'md' ? 'p-4' : 'p-4'}`}
    >
      <div className={`w-full ${z.box} rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-lg overflow-hidden`}>
        <div className={`${z.head} border-b border-light-outline-variant flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center ${badgePad} rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm`}>
              Tahap {step} dari 2
            </span>
            <h3 id="dcm-title" className="font-title text-title-md text-light-on-surface">
              {step === 1 ? cfg.step1Title : cfg.step2Title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Tutup popup"
            onClick={dc.close}
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
        <div className={`${z.body} flex flex-col gap-3`}>
          <p className="font-body text-body-md text-light-on-surface">{step === 1 ? cfg.step1Desc : cfg.step2Desc}</p>
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 text-body-sm text-light-on-surface-variant">
            {cfg.summary}
          </div>
        </div>
        {step === 1 ? (
          <div className={footBase}>
            <button type="button" onClick={dc.close} className={ghost}>Batal</button>
            <button type="button" onClick={dc.next} className={`${z.btn} rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container`}>Lanjutkan</button>
          </div>
        ) : (
          <div className={footBase}>
            <button type="button" onClick={dc.back} className={ghost}>Kembali</button>
            <button type="button" onClick={dc.confirm} className={solid}>{cfg.confirmLabel || confirmLabel}</button>
          </div>
        )}
      </div>
    </div>
  );
}
