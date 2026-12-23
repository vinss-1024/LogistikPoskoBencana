/** Teks badge stok per baris bahan di form Buat Pengiriman. */
export function stokBadge(item, bahan, qty, bad) {
  const stok = bahan.jumlah_tersedia ?? bahan.stok ?? 0;
  const satuan = bahan.satuan ?? bahan.unit ?? '';
  if (bad) return qty <= 0 ? 'Minimal 1' : `Kurang ${qty - stok} ${satuan}`;
  return item.touched ? `Sisa: ${stok - qty} ${satuan}` : 'Stok cukup';
}
