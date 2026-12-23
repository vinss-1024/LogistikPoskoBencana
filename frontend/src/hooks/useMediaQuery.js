import { useEffect, useState } from 'react';

/** Hook media query. Dipakai agar satu project menampilkan layout desktop atau mobile sesuai lebar layar. */
export default function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** Breakpoint `lg` Tailwind (1024px): ke atas = layout desktop, ke bawah = layout mobile. */
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
