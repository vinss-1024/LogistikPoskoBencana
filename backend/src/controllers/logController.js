const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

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

// GET /api/logs (Khusus Admin)
// Query opsional: ?aksi=, ?nama_tabel=, ?id_user=, ?search=, ?page=1, ?limit=50 (maks 200)
async function getLogs(req, res, next) {
  try {
    const { aksi, nama_tabel, id_user, search, page, limit } = req.query;

    let parsedPage = DEFAULT_PAGE;
    if (page !== undefined && String(page).trim() !== '') {
      parsedPage = parsePositiveInt(page);
      if (!parsedPage) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'Parameter page harus berupa bilangan bulat >= 1',
        });
      }
    }

    let parsedLimit = DEFAULT_LIMIT;
    if (limit !== undefined && String(limit).trim() !== '') {
      parsedLimit = parsePositiveInt(limit);
      if (!parsedLimit) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Parameter limit harus berupa bilangan bulat antara 1 sampai ${MAX_LIMIT}`,
        });
      }
      if (parsedLimit > MAX_LIMIT) {
        parsedLimit = MAX_LIMIT;
      }
    }

    const conditions = [];
    const params = [];

    if (aksi !== undefined && String(aksi).trim() !== '') {
      params.push(String(aksi).trim().toUpperCase());
      conditions.push(`UPPER(la.aksi) = $${params.length}`);
    }

    if (nama_tabel !== undefined && String(nama_tabel).trim() !== '') {
      params.push(String(nama_tabel).trim().toLowerCase());
      conditions.push(`LOWER(la.nama_tabel) = $${params.length}`);
    }

    if (id_user !== undefined && String(id_user).trim() !== '') {
      const parsedUserId = parsePositiveInt(id_user);
      if (!parsedUserId) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'Filter id_user harus berupa angka positif',
        });
      }
      params.push(parsedUserId);
      conditions.push(`la.id_user = $${params.length}`);
    }

    if (search !== undefined && String(search).trim() !== '') {
      params.push(`%${String(search).trim()}%`);
      conditions.push(
        `(COALESCE(la.keterangan, '') ILIKE $${params.length} OR u.nama ILIKE $${params.length} OR la.nama_tabel ILIKE $${params.length} OR la.aksi ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (parsedPage - 1) * parsedLimit;

    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM log_aktivitas la
      JOIN users u ON u.id_user = la.id_user
      JOIN roles r ON r.id_role = u.id_role
      ${whereClause}
    `;

    const dataParams = [...params, parsedLimit, offset];
    const limitParamIdx = params.length + 1;
    const offsetParamIdx = params.length + 2;

    const dataQuery = `
      SELECT
        la.id_log,
        la.id_user,
        u.nama AS nama_user,
        u.email AS email_user,
        r.nama_role,
        la.aksi,
        la.nama_tabel,
        la.id_record,
        la.keterangan,
        la.waktu
      FROM log_aktivitas la
      JOIN users u ON u.id_user = la.id_user
      JOIN roles r ON r.id_role = u.id_role
      ${whereClause}
      ORDER BY la.waktu DESC, la.id_log DESC
      LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}
    `;

    const [countResult, dataResult] = await Promise.all([
      pool.query(countQuery, params),
      pool.query(dataQuery, dataParams),
    ]);

    const total = Number(countResult.rows[0]?.total) || 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / parsedLimit);

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil log aktivitas',
      data: {
        items: dataResult.rows,
        pagination: {
          total,
          page: parsedPage,
          limit: parsedLimit,
          total_pages: totalPages,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getLogs,
};
