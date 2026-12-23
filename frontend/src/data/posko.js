import { loadStored, saveStored } from './storage.js';

// Dummy data posko (ERD: posko + koordinator). Slug dipakai pada rute /admin/posko/:slug.
export const POSKO = [
  {
    slug: 'melati',
    nama: 'Posko Melati',
    alamat: 'Jl. Raya Sukanagara No. 12',
    wilayah: 'Desa Sukamaju, Kec. Cianjur Selatan',
    lat: '-7.094210',
    lng: '107.125400',
    koordinator: 'Siti Aminah',
    pengungsi: 185,
    status: 'aktif',
    dibuat: '25 Nov 2026, 08:30 WIB',
  },
  {
    slug: 'mawar',
    nama: 'Posko Mawar',
    alamat: 'Lapangan Desa Jambudipa',
    wilayah: 'Desa Jambudipa, Kec. Warungkondang',
    lat: '-6.842150',
    lng: '107.098320',
    koordinator: 'Agus Pratama',
    pengungsi: 142,
    status: 'aktif',
    dibuat: '26 Nov 2026, 09:15 WIB',
  },
  {
    slug: 'anggrek',
    nama: 'Posko Anggrek',
    alamat: 'Balai Warga Cipendawa',
    wilayah: 'Desa Cipendawa, Kec. Pacet',
    lat: '-6.771240',
    lng: '107.043180',
    koordinator: 'Hendra Wijaya',
    pengungsi: 96,
    status: 'aktif',
    dibuat: '27 Nov 2026, 10:00 WIB',
  },
];

const POSKO_KEY = 'posko_list_v1';

export const getPoskoList = () => loadStored(POSKO_KEY, POSKO);

export const savePoskoList = (list) => {
  saveStored(POSKO_KEY, list);
  return list;
};

export const findPosko = (slug) => getPoskoList().find((p) => p.slug === slug);

export const googleMapsUrl = (lat, lng) => {
  const la = String(lat ?? '').trim();
  const ln = String(lng ?? '').trim();
  if (!la || !ln) return 'https://www.google.com/maps';
  return `https://www.google.com/maps?q=${encodeURIComponent(`${la},${ln}`)}`;
};

export const googleMapsPickerUrl = (lat, lng) => {
  const la = String(lat ?? '').trim();
  const ln = String(lng ?? '').trim();
  if (la && ln) return `https://www.google.com/maps/@${la},${ln},16z`;
  return 'https://www.google.com/maps/@-6.850000,107.100000,11z';
};

/** Validasi dan ekstraksi koordinat lat/lng dari link Google Maps tanpa API Key. */
export function parseGoogleMapsUrl(rawUrl) {
  const text = String(rawUrl || '').trim();
  if (!text) {
    return { ok: false, error: 'Tempel link Google Maps terlebih dahulu.' };
  }

  let decoded = text;
  try {
    decoded = decodeURIComponent(text);
  } catch {
    decoded = text;
  }

  const isShortLink = /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(text);
  if (isShortLink) {
    return {
      ok: false,
      error:
        'Link pendek Google Maps (maps.app.goo.gl / goo.gl) tidak dapat dibaca langsung di browser. Buka link tersebut terlebih dahulu lalu salin URL lengkap dari address bar yang berisi koordinat.',
    };
  }

  const isGoogleMaps =
    /^https?:\/\/(www\.|maps\.)?google\.[^/]+\/maps/i.test(text) ||
    /^https?:\/\/maps\.google\.[^/]+/i.test(text);

  if (!isGoogleMaps) {
    return {
      ok: false,
      error: 'Link harus berupa URL Google Maps yang valid (contoh: https://www.google.com/maps?q=-7.094210,107.125400).',
    };
  }

  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll|center)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
  ];

  for (const re of patterns) {
    const match = decoded.match(re);
    if (match) {
      const latNum = parseFloat(match[1]);
      const lngNum = parseFloat(match[2]);
      if (
        Number.isFinite(latNum) &&
        Number.isFinite(lngNum) &&
        latNum >= -90 &&
        latNum <= 90 &&
        lngNum >= -180 &&
        lngNum <= 180
      ) {
        return {
          ok: true,
          lat: latNum.toFixed(6),
          lng: lngNum.toFixed(6),
        };
      }
    }
  }

  return {
    ok: false,
    error: 'Koordinat latitude dan longitude tidak ditemukan di link Google Maps tersebut. Pastikan URL berisi @lat,lng atau ?q=lat,lng.',
  };
}

export const slugifyPosko = (nama, existingList) => {
  const base =
    String(nama || '')
      .toLowerCase()
      .replace(/^posko\s+/i, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'posko';
  const used = new Set(existingList.map((p) => p.slug));
  let candidate = base;
  let n = 2;
  while (used.has(candidate) || candidate === 'baru') {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
};
