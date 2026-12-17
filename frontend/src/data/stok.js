import { loadStored, saveStored } from './storage.js';

// Dummy data bahan_bantuan + stok_gudang + kategori_bantuan (ERD).
export const KATEGORI = ['Sembako', 'Air & Sanitasi', 'Obat-obatan', 'Perlengkapan Tidur'];

export const LOKASI_RAK = [
  'Gudang Utama - Rak A1',
  'Gudang Utama - Rak A2',
  'Gudang Utama - Rak A3',
  'Gudang Utama - Rak B1',
  'Gudang Utama - Rak B2',
  'Gudang Utama - Zona B',
];

export const BAHAN = [
  { kode: 'BRS-01', nama: 'Beras', kategori: 'Sembako', stok: 450, unit: 'kg', lokasi: 'Gudang Utama - Rak A1', keterangan: 'Karung 25 kg' },
  { kode: 'AIR-02', nama: 'Air Mineral', kategori: 'Air & Sanitasi', stok: 120, unit: 'dus', lokasi: 'Gudang Utama - Zona B', keterangan: 'Botol 600 ml isi 24' },
  { kode: 'MIE-03', nama: 'Mi Instan', kategori: 'Sembako', stok: 18, unit: 'dus', lokasi: 'Gudang Utama - Rak A3', keterangan: 'Isi 40 bungkus per dus' },
  { kode: 'MYK-04', nama: 'Minyak Goreng', kategori: 'Sembako', stok: 85, unit: 'liter', lokasi: 'Gudang Utama - Rak A2', keterangan: 'Kemasan pouch 2 liter' },
];

export const STOK_RENDAH = 20;

const KATEGORI_KEY = 'posko_kategori_v1';
const BAHAN_KEY = 'posko_bahan_v1';

export const getKategoriList = () => loadStored(KATEGORI_KEY, KATEGORI);
export const saveKategoriList = (list) => {
  saveStored(KATEGORI_KEY, list);
  return list;
};

export const getBahanList = () => loadStored(BAHAN_KEY, BAHAN);
export const saveBahanList = (list) => {
  saveStored(BAHAN_KEY, list);
  return list;
};

export const findBahan = (nama) => getBahanList().find((b) => b.nama === nama);

export const labelBahan = (b, rendah = '(Rendah)') =>
  `${b.nama} — Tersedia: ${b.stok} ${b.unit}${b.stok < STOK_RENDAH ? ` ${rendah}` : ''}`;

export const nextBahanKode = (list) => {
  let max = list.length;
  for (const item of list) {
    const m = String(item.kode || '').match(/(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  const used = new Set(list.map((b) => b.kode));
  let num = max + 1;
  let code = `BHN-${String(num).padStart(2, '0')}`;
  while (used.has(code)) {
    num += 1;
    code = `BHN-${String(num).padStart(2, '0')}`;
  }
  return code;
};

export const deductStokGudang = (shipItems) => {
  const list = getBahanList().map((b) => ({ ...b }));
  for (const it of shipItems) {
    const target = list.find((b) => b.nama === it.nama);
    if (target) {
      target.stok = Math.max(0, Number(target.stok) - Number(it.kirim));
    }
  }
  saveBahanList(list);
  return list;
};
