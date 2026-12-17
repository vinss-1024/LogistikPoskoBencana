import { useCallback, useState } from 'react';

/**
 * State untuk popup konfirmasi ganda (Tahap 1 dari 2 → Tahap 2 dari 2).
 *
 * ask({ step1Title, step1Desc, step2Title, step2Desc, summary, risk, onConfirm })
 */
export default function useDoubleConfirm() {
  const [cfg, setCfg] = useState(null);
  const [step, setStep] = useState(1);

  const ask = useCallback((config) => {
    setCfg(config);
    setStep(1);
  }, []);
  const close = useCallback(() => setCfg(null), []);
  const next = useCallback(() => setStep(2), []);
  const back = useCallback(() => setStep(1), []);
  const confirm = useCallback(() => {
    const fn = cfg?.onConfirm;
    setCfg(null);
    setStep(1);
    if (fn) fn();
  }, [cfg]);

  return { open: !!cfg, step, cfg, ask, close, next, back, confirm };
}
