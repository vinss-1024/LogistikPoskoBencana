import { loadStored, saveStored } from './storage.js';

// Dummy data pengiriman + detail_pengiriman + konfirmasi (ERD). Kode mengikuti desain: #P001…#P005.
export const STATUS_LIST = ['direncanakan', 'dalam_perjalanan', 'terkirim', 'dikonfirmasi', 'ada_selisih'];
export const POSKO_LIST = ['Posko Melati', 'Posko Mawar', 'Posko Anggrek'];

export const PENGIRIMAN = [
  {
    kode: 'P001', posko: 'Posko Melati', kecamatan: 'Kec. Sumberpucung', pengirim: 'Budi Santoso', koordinator: 'Siti Aminah',
    tanggal: '01 Des 2026', status: 'dikonfirmasi', dibuat: '01 Des 2026, 07:30 WIB', berangkat: '01 Des 2026, 08:15 WIB',
    tiba: '01 Des 2026, 11:05 WIB', catatan: 'Distribusi rutin mingguan.',
    times: { direncanakan: '01 Des, 07:30', dalam_perjalanan: '01 Des, 08:15', terkirim: '01 Des, 11:05', final: '01 Des, 11:40' },
    items: [
      { nama: 'Beras', unit: 'kg', kirim: 200, terima: 200 },
      { nama: 'Air Mineral', unit: 'dus', kirim: 40, terima: 40 },
      { nama: 'Minyak Goreng', unit: 'liter', kirim: 30, terima: 30 },
      { nama: 'Mi Instan', unit: 'dus', kirim: 10, terima: 10 },
    ],
  },
  {
    kode: 'P002', posko: 'Posko Mawar', kecamatan: 'Kec. Warungkondang', pengirim: 'Budi Santoso', koordinator: 'Agus Pratama',
    tanggal: '01 Des 2026', status: 'dalam_perjalanan', dibuat: '01 Des 2026, 08:00 WIB', berangkat: '01 Des 2026, 09:15 WIB',
    tiba: '', catatan: 'Prioritaskan kebutuhan dapur umum.',
    times: { direncanakan: '01 Des, 08:00', dalam_perjalanan: '01 Des, 09:15' },
    items: [
      { nama: 'Beras', unit: 'kg', kirim: 150, terima: null },
      { nama: 'Air Mineral', unit: 'dus', kirim: 40, terima: null },
      { nama: 'Mi Instan', unit: 'dus', kirim: 20, terima: null },
    ],
  },
  {
    kode: 'P003', posko: 'Posko Anggrek', kecamatan: 'Kec. Pacet', pengirim: 'Dedi Kurniawan', koordinator: 'Hendra Wijaya',
    tanggal: '30 Nov 2026', status: 'ada_selisih', dibuat: '30 Nov 2026, 10:15 WIB', berangkat: '30 Nov 2026, 11:00 WIB',
    tiba: '30 Nov 2026, 15:35 WIB', catatan: 'Prioritas air bersih untuk pengungsi.',
    times: { direncanakan: '30 Nov, 10:15', dalam_perjalanan: '30 Nov, 11:00', terkirim: '30 Nov, 15:40', final: '30 Nov, 16:05' },
    items: [
      { nama: 'Beras', unit: 'kg', kirim: 100, terima: 100 },
      { nama: 'Air Mineral', unit: 'dus', kirim: 30, terima: 26 },
      { nama: 'Minyak Goreng', unit: 'liter', kirim: 20, terima: 20 },
    ],
    catatanSelisih: '4 dus kemasan Air Mineral rusak dan bocor saat proses bongkar muat di halaman posko.',
  },
  {
    kode: 'P004', posko: 'Posko Melati', kecamatan: 'Kec. Sumberpucung', pengirim: 'Budi Santoso', koordinator: 'Siti Aminah',
    tanggal: '01 Des 2026', status: 'terkirim', dibuat: '01 Des 2026, 07:30 WIB', berangkat: '01 Des 2026, 08:15 WIB',
    tiba: '01 Des 2026, 11:20 WIB', catatan: '', ringkasBahan: 2,
    times: { direncanakan: '01 Des, 07:30', dalam_perjalanan: '01 Des, 08:15', terkirim: '01 Des, 11:20' },
    items: [
      { nama: 'Beras', unit: 'kg', kirim: 100, terima: null },
      { nama: 'Air Mineral', unit: 'dus', kirim: 30, terima: null },
      { nama: 'Minyak Goreng', unit: 'liter', kirim: 20, terima: null },
    ],
  },
  {
    kode: 'P005', posko: 'Posko Mawar', kecamatan: 'Kec. Warungkondang', pengirim: 'Dedi Kurniawan', koordinator: 'Agus Pratama',
    tanggal: '01 Des 2026', status: 'direncanakan', dibuat: '01 Des 2026, 13:00 WIB', berangkat: '', tiba: '', catatan: '',
    times: { direncanakan: '01 Des, 13:00' },
    items: [
      { nama: 'Air Mineral', unit: 'dus', kirim: 25, terima: null },
      { nama: 'Minyak Goreng', unit: 'liter', kirim: 15, terima: null },
    ],
  },
];

// Foto bukti (tabel bukti_pengiriman) tersedia sejak status "terkirim".
PENGIRIMAN.forEach((p) => {
  if (['terkirim', 'dikonfirmasi', 'ada_selisih'].includes(p.status)) {
    p.foto = {
      waktu: p.status === 'ada_selisih' ? '30 Nov 2026, 15:40 WIB' : p.tiba,
      latlng: '-6.771240, 107.043180',
      keterangan: 'Bantuan sudah diturunkan di tenda logistik utama.',
    };
  }
});

const PENGIRIMAN_KEY = 'posko_pengiriman_v1';
const KEBUTUHAN_KEY = 'posko_kebutuhan_v1';
const LOG_KEY = 'posko_log_aktivitas_v1';

export const INITIAL_KEBUTUHAN = [
  { bahan: 'Air Mineral', qty: '30', unit: 'dus', tanggal: '01 Des 2026', note: 'Untuk kebutuhan tenda pengungsi A', status: 'diproses' },
  { bahan: 'Beras', qty: '200', unit: 'kg', tanggal: '29 Nov 2026', note: 'Stok dapur umum utama', status: 'terpenuhi' },
];

export const INITIAL_LOGS = [
  {
    id: '#3',
    pengguna: 'Hendra Wijaya',
    aktivitas: 'KONFIRMASI_SELISIH',
    tone: 'error',
    tabel: 'konfirmasi_penerimaan',
    keterangan: 'Konfirmasi #P003 dengan selisih -4 dus Air Mineral',
    waktu: '30 Nov 2026, 16:05 WIB',
  },
  {
    id: '#4',
    pengguna: 'Budi Santoso',
    aktivitas: 'UPLOAD_BUKTI',
    tone: 'info',
    tabel: 'bukti_pengiriman',
    keterangan: 'Unggah foto bukti pengiriman #P004 di Posko Melati',
    waktu: '01 Des 2026, 11:20 WIB',
  },
  {
    id: '#5',
    pengguna: 'Rina Kusuma',
    aktivitas: 'BUAT_PENGIRIMAN',
    tone: 'success',
    tabel: 'pengiriman',
    keterangan: 'Membuat pengiriman #P005 ke Posko Mawar (stok dikurangi)',
    waktu: '01 Des 2026, 08:45 WIB',
  },
  {
    id: '#1',
    pengguna: 'Rina Kusuma',
    aktivitas: 'UPDATE_STOK',
    tone: 'warning',
    tabel: 'stok_gudang',
    keterangan: 'Penambahan stok Beras sebanyak 200 kg di Rak A1',
    waktu: '30 Nov 2026, 09:10 WIB',
  },
];

export const getPengirimanList = () => loadStored(PENGIRIMAN_KEY, PENGIRIMAN);
export const savePengirimanList = (list) => {
  saveStored(PENGIRIMAN_KEY, list);
  return list;
};

export const findPengiriman = (kode) =>
  getPengirimanList().find((p) => p.kode === String(kode).replace('#', ''));

export const itemCount = (p) => `${p.items.length} bahan`;

export const nextPengirimanKode = (list) => {
  let max = list.length;
  for (const p of list) {
    const m = String(p.kode || '').match(/(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  const used = new Set(list.map((p) => p.kode));
  let num = max + 1;
  let code = `P${String(num).padStart(3, '0')}`;
  while (used.has(code)) {
    num += 1;
    code = `P${String(num).padStart(3, '0')}`;
  }
  return code;
};

export const getKoordinatorRequests = () => loadStored(KEBUTUHAN_KEY, INITIAL_KEBUTUHAN);
export const saveKoordinatorRequests = (list) => {
  saveStored(KEBUTUHAN_KEY, list);
  return list;
};

export const getLogAktivitas = () => loadStored(LOG_KEY, INITIAL_LOGS);
export const appendLogAktivitas = (entry) => {
  const list = getLogAktivitas();
  const next = [{ ...entry }, ...list];
  saveStored(LOG_KEY, next);
  return next;
};

export const nowWibLabel = () => {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const d = String(now.getDate()).padStart(2, '0');
  const m = months[now.getMonth()];
  const y = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return {
    date: `${d} ${m} ${y}`,
    shortTime: `${d} ${m}, ${hh}:${mm}`,
    fullTime: `${d} ${m} ${y}, ${hh}:${mm} WIB`,
  };
};
