const { pool } = require('../config/db');

/**
 * Mencatat aktivitas user ke tabel log_aktivitas.
 * Mendukung pemanggilan di luar maupun di dalam SQL Transaction
 * dengan menerima instance client (hasil pool.connect()) ataupun pool.
 *
 * @param {import('pg').Pool | import('pg').PoolClient} clientOrPool
 * @param {{
 *   id_user: number,
 *   aksi: string,
 *   nama_tabel: string,
 *   id_record: number,
 *   keterangan?: string | null
 * }} payload
 */
async function catatLog(clientOrPool, { id_user, aksi, nama_tabel, id_record, keterangan = null }) {
  const executor = clientOrPool || pool;

  const aksiAman = String(aksi).slice(0, 30);
  const tabelAman = String(nama_tabel).slice(0, 50);
  const keteranganAman = keterangan !== null && keterangan !== undefined
    ? String(keterangan).slice(0, 255)
    : null;

  const query = `
    INSERT INTO log_aktivitas (id_user, aksi, nama_tabel, id_record, keterangan)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id_log, id_user, aksi, nama_tabel, id_record, keterangan, waktu
  `;

  const result = await executor.query(query, [
    id_user,
    aksiAman,
    tabelAman,
    id_record,
    keteranganAman,
  ]);

  return result.rows[0];
}

module.exports = {
  catatLog,
};
