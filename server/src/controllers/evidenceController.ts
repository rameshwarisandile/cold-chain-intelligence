import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const evidenceDirectory = path.join(__dirname, '../../uploads/evidence');
fs.mkdirSync(evidenceDirectory, { recursive: true });
const allowedExtensions = new Set(['.png', '.jpg', '.jpeg', '.csv', '.gpx']);
export const uploadEvidence = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, evidenceDirectory),
    filename: (_req, file, callback) => callback(null, `${Date.now()}-${Math.random().toString(36).slice(2, 9)}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!allowedExtensions.has(path.extname(file.originalname).toLowerCase())) return callback(new Error('Only PNG, JPG, CSV and GPX files are supported.'));
    callback(null, true);
  },
});

export const getEvidence = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM evidence ORDER BY created_at DESC LIMIT 50');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getEvidenceChain = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM evidence WHERE shipment_id = ? ORDER BY recorded_at DESC, id DESC', [req.params.shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getEvidenceFile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filename = path.basename(req.params.filename);
    const [rows] = await pool.execute('SELECT file_path, file_type FROM evidence WHERE file_name = ? OR file_path LIKE ? LIMIT 1', [filename, `%/${filename}`]) as any;
    if (!rows.length || !rows[0].file_path) return res.status(404).json({ success: false, message: 'Evidence file not found' });
    const storedPath = String(rows[0].file_path);
    const fullPath = storedPath.startsWith('/evidence/files/')
      ? path.join(evidenceDirectory, path.basename(storedPath))
      : path.resolve(evidenceDirectory, storedPath);
    if (!fullPath.startsWith(evidenceDirectory) || !fs.existsSync(fullPath)) return res.status(404).json({ success: false, message: 'Evidence file not found' });
    res.type(rows[0].file_type || path.extname(fullPath)).sendFile(fullPath);
  } catch (error) { next(error); }
};

export const createEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, incident_id, alert_id, action_id, evidence_type, description, file_url } = req.body;
    if (!shipment_id || !evidence_type) return res.status(400).json({ success: false, message: 'Shipment and evidence type are required' });
    const evidence_code = `EVD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const file_path = req.file ? `/evidence/files/${req.file.filename}` : (file_url || null);
    const file_name = req.file?.originalname || null;
    const file_type = req.file?.mimetype || null;
    const [result] = await pool.execute(
      'INSERT INTO evidence (evidence_code, shipment_id, incident_id, alert_id, action_id, evidence_type, source, file_path, file_name, file_type, description, recorded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [evidence_code, shipment_id, incident_id || null, alert_id || null, action_id || null, evidence_type, 'manual', file_path, file_name, file_type, description || null]
    );
    res.status(201).json({ success: true, evidenceId: (result as any).insertId, evidence_code });
  } catch (error) {
    if (req.file) fs.promises.unlink(req.file.path).catch(() => undefined);
    next(error);
  }
};

export const verifyEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE evidence SET is_verified = true, verified_by = ?, verified_at = NOW() WHERE id = ?', [req.user!.userId, req.params.id]);
    res.json({ success: true, message: 'Evidence verified' });
  } catch (error) { next(error); }
};

export const deleteEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT file_path FROM evidence WHERE id = ?', [req.params.id]) as any;
    await pool.execute('DELETE FROM evidence WHERE id = ?', [req.params.id]);
    if (rows[0]?.file_path?.startsWith('/evidence/files/')) {
      fs.promises.unlink(path.join(evidenceDirectory, path.basename(rows[0].file_path))).catch(() => undefined);
    }
    res.json({ success: true, message: 'Evidence deleted' });
  } catch (error) { next(error); }
};
