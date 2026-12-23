const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB per file (aman di bawah batas 4.5 MB Vercel Serverless)
const MAX_FILES = 5;

const ALLOWED_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

// Mode memoryStorage dipakai saat berjalan di Vercel atau ketika Vercel Blob aktif
// (filesystem Vercel bersifat read-only sehingga dilarang memanggil fs.mkdirSync di top-level)
const useMemoryStorage = Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN);

function generateUniqueFilename(file) {
  const ext =
    ALLOWED_MIME_TYPES[file.mimetype] ||
    path.extname(file.originalname || '').toLowerCase() ||
    '.jpg';
  const randomHex = crypto.randomBytes(6).toString('hex');
  return `bukti-${Date.now()}-${randomHex}${ext}`;
}

const storage = useMemoryStorage
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination(req, file, cb) {
        if (!fs.existsSync(UPLOAD_DIR)) {
          fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }
        cb(null, UPLOAD_DIR);
      },
      filename(req, file, cb) {
        cb(null, generateUniqueFilename(file));
      },
    });

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES[file.mimetype]) {
    const err = new Error('Format file tidak didukung. Hanya gambar JPG/JPEG, PNG, atau WEBP yang diperbolehkan');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});

// Handler multi-upload maksimal 5 foto dengan field name 'foto'
const uploadBuktiFoto = upload.array('foto', MAX_FILES);

module.exports = {
  upload,
  uploadBuktiFoto,
  UPLOAD_DIR,
  useMemoryStorage,
  generateUniqueFilename,
};
