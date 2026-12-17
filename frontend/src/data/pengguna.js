import { loadStored, saveStored } from './storage.js';

export const ROLES = ['Admin', 'Pengirim', 'Koordinator Posko'];

export const INITIAL_PENGGUNA = [
  {
    id: 'USR-01',
    nama: 'Rina Kusuma',
    email: 'rina.admin@posko.id',
    hp: '0811-2233-4455',
    peran: 'Admin',
    status: 'Aktif',
  },
  {
    id: 'USR-02',
    nama: 'Budi Santoso',
    email: 'budi.kurir@posko.id',
    hp: '0812-7788-9900',
    peran: 'Pengirim',
    status: 'Aktif',
  },
  {
    id: 'USR-03',
    nama: 'Siti Aminah',
    email: 'siti.melati@posko.id',
    hp: '0812-3456-7890',
    peran: 'Koordinator Posko',
    status: 'Aktif',
  },
];

const PENGGUNA_KEY = 'posko_pengguna_v1';

export const getPenggunaList = () => loadStored(PENGGUNA_KEY, INITIAL_PENGGUNA);

export const savePenggunaList = (list) => {
  saveStored(PENGGUNA_KEY, list);
  return list;
};

export const nextPenggunaId = (list) => {
  const used = new Set(list.map((u) => String(u.id).toUpperCase()));
  let max = list.length;
  for (const u of list) {
    const m = String(u.id || '').match(/(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  let num = max + 1;
  let candidate = `USR-${String(num).padStart(2, '0')}`;
  while (used.has(candidate)) {
    num += 1;
    candidate = `USR-${String(num).padStart(2, '0')}`;
  }
  return candidate;
};
