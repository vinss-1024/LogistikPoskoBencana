// Helper standar format JSON response sesuai API Contract
// agar semua endpoint mengembalikan struktur yang konsisten untuk frontend.

function successResponse(res, { statusCode = 200, message = 'Berhasil', data = null } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function errorResponse(res, { statusCode = 500, message = 'Terjadi kesalahan pada server', errors = null } = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = {
  successResponse,
  errorResponse,
};
