import { useMemo } from 'react';
import ResponsivePage from '../../layouts/ResponsivePage';
import { getLogAktivitas } from '../../data/pengiriman';
import LogAktivitasDesktop from './views/LogAktivitasDesktop';
import LogAktivitasMobile from './views/LogAktivitasMobile';

export default function LogAktivitas() {
  const logs = useMemo(() => getLogAktivitas(), []);
  return <ResponsivePage desktop={<LogAktivitasDesktop logs={logs} />} mobile={<LogAktivitasMobile logs={logs} />} />;
}
