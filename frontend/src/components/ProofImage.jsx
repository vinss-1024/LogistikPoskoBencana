import { useState } from 'react';

/** Foto bukti pengiriman. Bila URL gagal dimuat, tampilkan placeholder dengan ukuran yang sama. */
export default function ProofImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} flex items-center justify-center bg-light-surface-container text-light-on-surface-variant`}
      >
        <span className="material-symbols-outlined text-[28px]">image</span>
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
