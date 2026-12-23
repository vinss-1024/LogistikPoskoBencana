// Entrypoint Serverless Function untuk Vercel
// Memastikan process.env terbaca saat dijalankan lokal dengan `vercel dev`
require('dotenv').config();

const app = require('../src/app');

module.exports = app;
