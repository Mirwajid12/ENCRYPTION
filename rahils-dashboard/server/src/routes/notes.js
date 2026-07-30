import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import Note from '../models/Note.js';
import { requireAuth } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = crypto.randomBytes(8).toString('hex');
    cb(null, `${Date.now()}-${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    cb(new Error('Only PDF files are allowed'));
  },
});

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ notes });
});

router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'A PDF file is required' });
  const note = await Note.create({
    user: req.user.id,
    title: req.body.title || req.file.originalname.replace(/\.pdf$/i, ''),
    subject: req.body.subject || 'General',
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
  });
  res.status(201).json({ note });
});

// Stream the PDF inline so it can be viewed inside the app.
router.get('/:id/file', async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
  if (!note) return res.status(404).json({ error: 'Note not found' });
  const filePath = path.join(uploadDir, note.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on disk' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${note.originalName}"`);
  fs.createReadStream(filePath).pipe(res);
});

router.delete('/:id', async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!note) return res.status(404).json({ error: 'Note not found' });
  const filePath = path.join(uploadDir, note.filename);
  fs.promises.unlink(filePath).catch(() => {});
  res.json({ ok: true });
});

export default router;
