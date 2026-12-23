const BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return `${String(d.getDate()).padStart(2, '0')} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(iso)}, ${hh}:${mm} WIB`;
}

export function formatShortTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${String(d.getDate()).padStart(2, '0')} ${BULAN_ID[d.getMonth()]}, ${hh}:${mm}`;
}

export function formatRoleLabel(namaRole) {
  if (namaRole === 'admin') return 'Admin Gudang';
  if (namaRole === 'pengirim') return 'Pengirim';
  if (namaRole === 'koordinator') return 'Koordinator Posko';
  return namaRole || '—';
}

export function formatBahanOptionLabel(b, lowTag = '(Stok Rendah)', threshold = 20) {
  const nama = b.nama_bahan ?? b.nama ?? '';
  const stok = b.jumlah_tersedia ?? b.stok ?? 0;
  const satuan = b.satuan ?? b.unit ?? '';
  return `${nama} — Tersedia ${stok} ${satuan}${stok < threshold ? ` ${lowTag}` : ''}`;
}
