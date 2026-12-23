const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');

const SELISIH_BASE_SELECT = `
  SELECT
    dk.id_detail_konfirmasi,
    kp.id_konfirmasi,
    pg.id_pengiriman,
    p.id_posko,
    p.nama_posko,
    u_koor.nama AS nama_koordinator,
    bb.id_bahan,
    bb.nama_bahan,
    bb.satuan,
    dp.jumlah_dikirim::int AS jumlah_dikirim,
    dk.jumlah_diterima::int AS jumlah_diterima,
    (dp.jumlah_dikirim - dk.jumlah_diterima)::int AS selisih,
    dk.catatan_selisih,
    kp.waktu_konfirmasi
  FROM detail_konfirmasi dk
  JOIN konfirmasi_penerimaan kp ON kp.id_konfirmasi = dk.id_konfirmasi
  JOIN detail_pengiriman dp ON dp.id_detail_pengiriman = dk.id_detail_pengiriman
  JOIN pengiriman pg ON pg.id_pengiriman = kp.id_pengiriman
  JOIN posko p ON p.id_posko = pg.id_posko
  JOIN users u_koor ON u_koor.id_user = kp.id_koordinator
  JOIN bahan_bantuan bb ON bb.id_bahan = dp.id_bahan
`;

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

// GET /api/dashboard/admin (Khusus Admin)
async function getAdminDashboard(req, res, next) {
  try {
    const [
      poskoSummaryRes,
      bahanCountRes,
      pengirimanStatusRes,
      selisihCountRes,
      permintaanMenungguRes,
      pengirimanTerbaruRes,
      belumTerkonfirmasiRes,
      poskoBelumTerlayaniRes,
      daftarSelisihRes,
    ] = await Promise.all([
      // 1. Total posko aktif & total pengungsi aktif
      pool.query(
        `SELECT
          COUNT(*)::int AS total_posko_aktif,
          COALESCE(SUM(jumlah_pengungsi), 0)::int AS total_pengungsi_aktif
        FROM posko
        WHERE status_posko = 'aktif'`
      ),

      // 2. Total jenis bahan bantuan
      pool.query('SELECT COUNT(*)::int AS total_bahan FROM bahan_bantuan'),

      // 3. Jumlah pengiriman per status
      pool.query(
        `SELECT status, COUNT(*)::int AS total
        FROM pengiriman
        GROUP BY status`
      ),

      // 4. Total baris item selisih
      pool.query(
        `SELECT COUNT(*)::int AS total_item_selisih
        FROM detail_konfirmasi dk
        JOIN detail_pengiriman dp ON dp.id_detail_pengiriman = dk.id_detail_pengiriman
        WHERE dk.jumlah_diterima < dp.jumlah_dikirim`
      ),

      // 5. Total permintaan menunggu
      pool.query(
        `SELECT COUNT(*)::int AS permintaan_menunggu
        FROM permintaan_posko
        WHERE status = 'menunggu'`
      ),

      // 6. 5 pengiriman terbaru
      pool.query(
        `SELECT
          pg.id_pengiriman,
          pg.id_posko,
          p.nama_posko,
          p.desa_kecamatan,
          pg.id_pengirim,
          u_pengirim.nama AS nama_pengirim,
          pg.status,
          pg.tanggal_dibuat,
          (SELECT COUNT(*)::int FROM detail_pengiriman dp WHERE dp.id_pengiriman = pg.id_pengiriman) AS jumlah_item
        FROM pengiriman pg
        JOIN posko p ON p.id_posko = pg.id_posko
        JOIN users u_pengirim ON u_pengirim.id_user = pg.id_pengirim
        ORDER BY pg.tanggal_dibuat DESC, pg.id_pengiriman DESC
        LIMIT 5`
      ),

      // 7. Pengiriman berstatus 'terkirim' (menunggu konfirmasi koordinator)
      pool.query(
        `SELECT
          pg.id_pengiriman,
          pg.id_posko,
          p.nama_posko,
          p.desa_kecamatan,
          pg.id_pengirim,
          u_pengirim.nama AS nama_pengirim,
          p.id_koordinator,
          u_koor.nama AS nama_koordinator,
          u_koor.no_hp AS no_hp_koordinator,
          pg.tanggal_dibuat,
          pg.waktu_berangkat,
          pg.waktu_tiba,
          pg.status,
          (SELECT COUNT(*)::int FROM detail_pengiriman dp WHERE dp.id_pengiriman = pg.id_pengiriman) AS jumlah_item,
          (SELECT COUNT(*)::int FROM bukti_pengiriman bp WHERE bp.id_pengiriman = pg.id_pengiriman) AS jumlah_bukti
        FROM pengiriman pg
        JOIN posko p ON p.id_posko = pg.id_posko
        JOIN users u_pengirim ON u_pengirim.id_user = pg.id_pengirim
        JOIN users u_koor ON u_koor.id_user = p.id_koordinator
        WHERE pg.status = 'terkirim'
        ORDER BY pg.waktu_tiba ASC NULLS LAST, pg.id_pengiriman ASC`
      ),

      // 8. Posko aktif yang belum memiliki pengiriman selain 'dibatalkan'
      pool.query(
        `SELECT
          p.id_posko,
          p.nama_posko,
          p.desa_kecamatan,
          p.jumlah_pengungsi::int AS jumlah_pengungsi,
          p.id_koordinator,
          u.nama AS nama_koordinator,
          u.no_hp AS no_hp_koordinator
        FROM posko p
        JOIN users u ON u.id_user = p.id_koordinator
        WHERE p.status_posko = 'aktif'
          AND NOT EXISTS (
            SELECT 1
            FROM pengiriman pg
            WHERE pg.id_posko = p.id_posko
              AND pg.status <> 'dibatalkan'
          )
        ORDER BY p.jumlah_pengungsi DESC, p.id_posko ASC`
      ),

      // 9. Daftar item selisih terbaru (maks 10 untuk ringkasan dashboard)
      pool.query(
        `${SELISIH_BASE_SELECT}
        WHERE dk.jumlah_diterima < dp.jumlah_dikirim
        ORDER BY kp.waktu_konfirmasi DESC, dk.id_detail_konfirmasi DESC
        LIMIT 10`
      ),
    ]);

    const pengirimanPerStatus = {
      direncanakan: 0,
      dalam_perjalanan: 0,
      terkirim: 0,
      dikonfirmasi: 0,
      ada_selisih: 0,
      dibatalkan: 0,
    };

    let totalPengiriman = 0;
    for (const row of pengirimanStatusRes.rows) {
      const count = Number(row.total) || 0;
      if (Object.prototype.hasOwnProperty.call(pengirimanPerStatus, row.status)) {
        pengirimanPerStatus[row.status] = count;
      }
      totalPengiriman += count;
    }

    const poskoSummary = poskoSummaryRes.rows[0] || {
      total_posko_aktif: 0,
      total_pengungsi_aktif: 0,
    };

    const ringkasan = {
      total_posko_aktif: Number(poskoSummary.total_posko_aktif) || 0,
      total_pengungsi_aktif: Number(poskoSummary.total_pengungsi_aktif) || 0,
      total_bahan: Number(bahanCountRes.rows[0]?.total_bahan) || 0,
      total_pengiriman: totalPengiriman,
      pengiriman_per_status: pengirimanPerStatus,
      belum_terkonfirmasi: pengirimanPerStatus.terkirim,
      total_item_selisih: Number(selisihCountRes.rows[0]?.total_item_selisih) || 0,
      permintaan_menunggu: Number(permintaanMenungguRes.rows[0]?.permintaan_menunggu) || 0,
    };

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil data dashboard admin',
      data: {
        ringkasan,
        pengiriman_terbaru: pengirimanTerbaruRes.rows,
        pengiriman_belum_terkonfirmasi: belumTerkonfirmasiRes.rows,
        posko_belum_terlayani: poskoBelumTerlayaniRes.rows,
        daftar_selisih: daftarSelisihRes.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/dashboard/selisih (Khusus Admin)
// Query opsional: ?id_posko=, ?search=
async function getDaftarSelisih(req, res, next) {
  try {
    const { id_posko, search } = req.query;
    const conditions = ['dk.jumlah_diterima < dp.jumlah_dikirim'];
    const params = [];

    if (id_posko !== undefined && String(id_posko).trim() !== '') {
      const parsedPoskoId = parsePositiveInt(id_posko);
      if (!parsedPoskoId) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'Filter id_posko harus berupa angka positif',
        });
      }
      params.push(parsedPoskoId);
      conditions.push(`p.id_posko = $${params.length}`);
    }

    if (search !== undefined && String(search).trim() !== '') {
      params.push(`%${String(search).trim()}%`);
      conditions.push(
        `(p.nama_posko ILIKE $${params.length} OR bb.nama_bahan ILIKE $${params.length} OR u_koor.nama ILIKE $${params.length} OR COALESCE(dk.catatan_selisih, '') ILIKE $${params.length})`
      );
    }

    const result = await pool.query(
      `${SELISIH_BASE_SELECT}
      WHERE ${conditions.join(' AND ')}
      ORDER BY kp.waktu_konfirmasi DESC, dk.id_detail_konfirmasi DESC`,
      params
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar seluruh item selisih',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAdminDashboard,
  getDaftarSelisih,
};
