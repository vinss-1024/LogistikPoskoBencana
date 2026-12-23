import { useIsDesktop } from '../hooks/useMediaQuery';

/** Satu rute, dua tampilan: layout desktop (>= 1024px) atau mobile. State halaman tetap dipegang pemanggil. */
export default function ResponsivePage({ desktop, mobile }) {
  return useIsDesktop() ? desktop : mobile;
}
