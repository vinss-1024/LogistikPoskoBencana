import { Navigate, useParams } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import { findPengiriman } from '../../data/pengiriman';
import DetailPengirimanDesktop from './views/DetailPengirimanDesktop';
import DetailPengirimanMobile from './views/DetailPengirimanMobile';

export default function DetailPengiriman() {
  const { kode } = useParams();
  const d = findPengiriman(kode);
  if (!d) return <Navigate to="/admin/pengiriman" replace />;
  return <ResponsivePage desktop={<DetailPengirimanDesktop d={d} />} mobile={<DetailPengirimanMobile d={d} />} />;
}
