// Script helper untuk menjalankan database/seed.sql langsung dari Node.js
// Mendukung PostgreSQL lokal maupun PostgreSQL Cloud (Neon) via DATABASE_URL + SSL.
// Jalankan dengan perintah: npm run seed
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const fs = require('fs');
const { pool, hasDatabaseUrl } = require('../src/config/db');

async function runSeed() {
  const seedSqlPath = path.join(__dirname, 'seed.sql');
  const sql = fs.readFileSync(seedSqlPath, 'utf8');

  console.log(
    `[SEED] Menghubungkan ke PostgreSQL (${hasDatabaseUrl ? 'DATABASE_URL / Cloud SSL' : 'Konfigurasi Lokal'})...`
  );

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('[SEED] Data awal berhasil dimasukkan ke database PostgreSQL (idempoten)!');
    console.log('[SEED] Akun login awal (password: password123):');
    console.log('       - Admin       : admin@logistik.id');
    console.log('       - Pengirim    : pengirim1@logistik.id / pengirim2@logistik.id');
    console.log('       - Koordinator : koordinator1@logistik.id / koordinator2@logistik.id');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[SEED] Gagal menjalankan seed (ROLLBACK dilakukan):', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runSeed();
