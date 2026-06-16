const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Paths ----
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure uploads directory exists
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ---- Multer config ----
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || '';
    const safeExt = ext.replace(/[^a-zA-Z0-9.]/g, '');
    const filename = `${Date.now()}_${Math.random().toString(16).slice(2)}${safeExt}`.toLowerCase();
    cb(null, filename);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      // Images only
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ];
    if (!allowed.includes(file.mimetype)) {
      return cb(
        new Error('Sadece fotoğraf yüklenebilir (jpg, png, webp, gif).')
      );
    }
    cb(null, true);
  }
});

// ---- Middleware ----
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

/**
 * Upload endpoint
 * Not: Multer hataları (fileFilter / limits) genelde 500/HTML dönebiliyor.
 * Burada JSON hata döndürmek için try/catch + hata yakalama ekliyoruz.
 */
app.post('/api/upload', (req, res) => {
  const handler = upload.array('photos', 20);

  handler(req, res, (err) => {
    if (err) {
      console.error('Upload error:', {
        message: err.message,
        code: err.code,
        name: err.name
      });
      return res.status(400).json({ ok: false, error: err.message || 'Upload hatası' });
    }

    const files = (req.files || []).map(f => ({
      originalName: f.originalname,
      filename: f.filename,
      url: `/uploads/${f.filename}`,
      mimeType: f.mimetype,
      size: f.size
    }));

    res.json({ ok: true, files });
  });
});

// List uploaded photos
app.get('/api/photos', (req, res) => {
  fs.readdir(UPLOADS_DIR, (err, items) => {
    if (err) return res.status(500).json({ ok: false, error: 'Liste alınamadı' });

    const photos = items
      .filter(name => /\.(jpe?g|png|webp|gif)$/i.test(name))
      .sort((a, b) => {
        // best-effort sort by filename prefix timestamp
        const ta = parseInt(a.split('_')[0], 10);
        const tb = parseInt(b.split('_')[0], 10);
        if (Number.isNaN(ta) || Number.isNaN(tb)) return a.localeCompare(b);
        return tb - ta;
      })
      .map(filename => ({
        filename,
        url: `/uploads/${filename}`
      }));

    res.json({ ok: true, photos });
  });
});

// Serve uploads statically (images)
app.use('/uploads', express.static(UPLOADS_DIR));

// Health
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
