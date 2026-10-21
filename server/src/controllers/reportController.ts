import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const generateFinalReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    
    const [[shipment]] = await pool.execute('SELECT * FROM shipments WHERE id = ?', [shipmentId]) as any;
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    const [alerts] = await pool.execute('SELECT * FROM alerts WHERE shipment_id = ?', [shipmentId]);
    const [incidents] = await pool.execute('SELECT * FROM incidents WHERE shipment_id = ?', [shipmentId]);
    const [handovers] = await pool.execute('SELECT * FROM handover_records WHERE shipment_id = ?', [shipmentId]);
    
    const reportData = { shipment, alerts, incidents, handovers };
    
    const report_code = `RPT-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const [result] = await pool.execute(
      'INSERT INTO reports (report_code, shipment_id, report_type, title, content, generated_by) VALUES (?, ?, "final_shipment", ?, ?, ?)',
      [report_code, shipmentId, `Final shipment report ${report_code}`, JSON.stringify(reportData), req.user!.userId]
    );
    
    await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, event_title, description, event_time) VALUES (?, "report_generated", ?, ?, NOW())',
      [shipmentId, 'Final report generated', `Final report ${report_code} generated`]
    );
    
    res.status(201).json({ success: true, reportId: (result as any).insertId, report_code, data: reportData });
  } catch (error) { next(error); }
};

export const getReports = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.id, r.report_code, r.shipment_id, r.report_type, r.title, r.generated_at,
       s.shipment_code, s.product_name
       FROM reports r LEFT JOIN shipments s ON s.id = r.shipment_id
       ORDER BY r.generated_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getReportById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM reports WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};
