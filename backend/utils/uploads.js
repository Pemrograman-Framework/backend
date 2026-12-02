const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const MAX_BYTES = 3 * 1024 * 1024;
const TYPES = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function parseImage(dataUrl) {
  if (dataUrl == null || dataUrl === '') return null;
  if (typeof dataUrl !== 'string') {
    const e = new Error('Data foto tidak valid.');
    e.status = 422;
    throw e;
  }
  const m = /^data:(image\/[a-z+.-]+);base64,([A-Za-z0-9+/=\r\n]+)$/i.exec(dataUrl);
  if (!m || !TYPES[m[1].toLowerCase()]) {
    const e = new Error('Format foto tidak didukung. Gunakan JPG, PNG, atau WEBP.');
    e.status = 422;
    throw e;
  }
  const encoded = m[2].replace(/[\r\n]/g, '');
  if (encoded.length > Math.ceil(MAX_BYTES / 3) * 4) {
    const e = new Error('Ukuran foto maksimal 3 MB.');
    e.status = 422;
    throw e;
  }
  const buf = Buffer.from(encoded, 'base64');
  if (!buf.length || buf.length > MAX_BYTES) {
    const e = new Error('Ukuran foto maksimal 3 MB.');
    e.status = 422;
    throw e;
  }
  return { buffer: buf, mimeType: m[1].toLowerCase() };
}

const imageName = (mimeType) =>
  `disc-${Date.now()}-${crypto.randomBytes(12).toString('hex')}.${TYPES[mimeType]}`;
const exists = (name) => !!name && /^[\w.-]+$/.test(name) && fs.existsSync(path.join(UPLOAD_DIR, name));

module.exports = { parseImage, imageName, exists, UPLOAD_DIR };
