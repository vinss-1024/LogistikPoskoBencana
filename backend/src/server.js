// Wajib dipanggil paling awal agar seluruh process.env terbaca
require('dotenv').config();

const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, async () => {
  console.log(`==================================================`);
  console.log(`Server backend berjalan di http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`==================================================`);

  try {
    const dbInfo = await testConnection();
    console.log(`[DB] Terhubung ke PostgreSQL (${dbInfo.database_name}) pada ${dbInfo.server_time}`);
  } catch (err) {
    console.warn(`[DB] Belum terhubung ke PostgreSQL: ${err.message}`);
    console.warn(`[DB] Pastikan PostgreSQL aktif dan isi DB_NAME/DB_PASSWORD yang benar di file .env`);
  }
});
