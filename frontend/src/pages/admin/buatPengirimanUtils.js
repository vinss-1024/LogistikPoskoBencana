/** Teks badge stok per baris bahan di form Buat Pengiriman. */
export function stokBadge(item, bahan, qty, bad) {
  if (bad) return qty <= 0 ? 'Minimal 1' : `Kurang ${qty - bahan.stok} ${bahan.unit}`;
  return item.touched ? `Sisa: ${bahan.stok - qty} ${bahan.unit}` : 'Stok cukup';
}
