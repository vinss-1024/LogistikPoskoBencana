export const ADMIN_NAV = [
  { to: '/admin', icon: 'dashboard', label: 'Dashboard', match: (p) => p === '/admin' },
  { to: '/admin/pengiriman', icon: 'local_shipping', label: 'Pengiriman', match: (p) => /^\/admin\/pengiriman(\/(?!buat)[^/]+)?$/.test(p) },
  { to: '/admin/pengiriman/buat', icon: 'add_box', label: 'Buat Pengiriman', match: (p) => p === '/admin/pengiriman/buat' },
  { to: '/admin/posko', icon: 'location_on', label: 'Daftar Posko', match: (p) => p.startsWith('/admin/posko') },
  { to: '/admin/bahan-stok', icon: 'inventory_2', label: 'Bahan & Stok', match: (p) => p.startsWith('/admin/bahan-stok') },
  { to: '/admin/log-aktivitas', icon: 'history', label: 'Log Aktivitas', match: (p) => p.startsWith('/admin/log-aktivitas') },
  { to: '/admin/pengguna', icon: 'group', label: 'Manajemen Pengguna', match: (p) => p.startsWith('/admin/pengguna') },
];
