const { Pool } = require('pg');

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());

// Jika DATABASE_URL tersedia (Neon / Production), gunakan connectionString + SSL.
// Jika tidak tersedia, gunakan konfigurasi lokal untuk pengembangan.
const poolConfig = hasDatabaseUrl
  ? {
      connectionString: process.env.DATABASE_URL.trim(),
      ssl: {
        rejectUnauthorized: false,
      },
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'db_logistik_posko',
    };

const pool = new Pool(poolConfig);

// Log error jika ada koneksi idle di pool yang tiba-tiba terputus
pool.on('error', (err) => {
  console.error('[DB] Koneksi idle PostgreSQL mengalami error:', err.message);
});

// Helper untuk mengecek apakah koneksi ke PostgreSQL berhasil
async function testConnection() {
  const result = await pool.query(
    'SELECT NOW() AS server_time, current_database() AS database_name'
  );
  return result.rows[0];
}

module.exports = {
  pool,
  testConnection,
  hasDatabaseUrl,
};
