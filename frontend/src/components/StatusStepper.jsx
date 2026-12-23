import { statusTone } from './StatusBadge';

/**
 * Status Progress Stepper horizontal: direncanakan → dalam_perjalanan → terkirim → dikonfirmasi / ada_selisih.
 * Progres dihitung dari `status` (alur: Admin → Pengirim → otomatis saat Koordinator konfirmasi).
 *
 * times: { direncanakan, dalam_perjalanan, terkirim, final } — teks waktu per tahap.
 * size : 'sm' (ikon 28px) | 'md' (ikon 32px).
 */
const STEPS = ['direncanakan', 'dalam_perjalanan', 'terkirim'];
const PENDING_ICON = ['check', 'local_shipping', 'inventory', 'verified'];

const REACHED = { direncanakan: 0, dalam_perjalanan: 1, terkirim: 2, dikonfirmasi: 3, ada_selisih: 3 };

const DIM = {
  sm: { circle: 'w-7 h-7', icon: 'text-[16px]', line: 'mt-3.5', label: 'leading-tight', time: 'text-[11px]', gap: 'gap-1' },
  md: { circle: 'w-8 h-8', icon: 'text-[18px]', line: 'mt-4', label: '', time: 'text-body-sm', gap: 'gap-2' },
};

export default function StatusStepper({ status, times = {}, size = 'sm', minWidth = 340, hint = false, pendingText = 'Menunggu konfirmasi' }) {
  if (status === 'dibatalkan') {
    return (
      <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex items-center gap-2 text-light-on-surface-variant">
        <span className="material-symbols-outlined text-[18px] text-light-error" aria-hidden="true">cancel</span>
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-light-on-surface">Pengiriman Dibatalkan</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Stok gudang telah dikembalikan ke jumlah semula.
          </span>
        </div>
      </div>
    );
  }

  const d = DIM[size];
  const reached = REACHED[status] ?? 0;
  const isFinal = reached === 3;
  const finalError = status === 'ada_selisih';

  const lineColor = (i) => {
    if (i >= reached) return 'bg-light-outline-variant';
    if (i === 2) return finalError ? 'bg-light-error' : 'bg-success';
    return 'bg-light-primary';
  };

  const stepNode = (i) => {
    const label = i < 3 ? STEPS[i] : isFinal ? status : 'dikonfirmasi / ada_selisih';
    const time = i < 3 ? times[STEPS[i]] || '—' : isFinal ? times.final || '—' : pendingText;
    // selesai
    let circle = 'bg-light-primary text-light-on-primary';
    let icon = 'check';
    let labelCls = 'text-light-on-surface';
    let current = false;

    if (i > reached || (i === 3 && !isFinal)) {
      circle = 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant';
      icon = PENDING_ICON[i];
      labelCls = 'text-light-on-surface-variant';
    } else if (i === reached && (i === 1 || i === 2)) {
      current = true;
      circle = `${i === 1 ? 'bg-warning-container text-on-warning-container' : 'bg-info-container text-on-info-container'} border-2 border-light-primary`;
      icon = PENDING_ICON[i];
      labelCls = 'text-light-primary';
    } else if (i === 3) {
      circle = finalError ? 'bg-light-error text-light-on-error' : 'bg-success text-on-success';
      icon = finalError ? 'warning' : 'check';
      labelCls = finalError ? 'text-light-error' : 'text-success';
    }
    return (
      <div key={i} className="flex-1 flex flex-col items-center text-center gap-1" aria-current={current ? 'step' : undefined}>
        <div className={`${d.circle} rounded-full ${circle} flex items-center justify-center`}>
          <span className={`material-symbols-outlined ${d.icon}`} aria-hidden="true">{icon}</span>
        </div>
        <span className={`font-label text-label-sm ${labelCls} ${d.label}`}>{label}</span>
        <span className={`font-body ${d.time} text-light-on-surface-variant ${time === '—' ? '' : 'tabular-nums'}`}>{time}</span>
        {hint && i === 3 && finalError && (
          <span className="font-body text-[10px] text-light-on-surface-variant">(vs dikonfirmasi)</span>
        )}
      </div>
    );
  };

  const nodes = [];
  for (let i = 0; i < 4; i += 1) {
    nodes.push(stepNode(i));
    if (i < 3) nodes.push(<div key={`l${i}`} className={`h-0.5 flex-1 ${lineColor(i)} ${d.line}`} />);
  }

  return (
    <div className="overflow-x-auto pb-1">
      <div className={`flex items-start justify-between ${d.gap}`} style={{ minWidth }}>{nodes}</div>
    </div>
  );
}

export { statusTone };
