/** Label status baku PoskoLogistik → warna semantik (sesuai design system). */
const TONE = {
  dikonfirmasi: 'bg-success-container text-on-success-container',
  terpenuhi: 'bg-success-container text-on-success-container',
  aktif: 'bg-success-container text-on-success-container',
  aman: 'bg-success-container text-on-success-container',
  dalam_perjalanan: 'bg-warning-container text-on-warning-container',
  diproses: 'bg-warning-container text-on-warning-container',
  menunggu: 'bg-warning-container text-on-warning-container',
  direncanakan: 'bg-info-container text-on-info-container',
  terkirim: 'bg-info-container text-on-info-container',
  ada_selisih: 'bg-light-error-container text-light-on-error-container',
  dibatalkan: 'bg-light-surface-container-highest text-light-on-surface-variant',
  ditutup: 'bg-light-surface-container-highest text-light-on-surface-variant',
};

export const statusTone = (status) => TONE[status] || 'bg-light-surface-container text-light-on-surface-variant';

export default function StatusBadge({ status, className = 'px-2.5 py-1', children }) {
  return (
    <span className={`font-label text-label-sm rounded-full ${className} ${statusTone(status)}`}>
      {children ?? status}
    </span>
  );
}
