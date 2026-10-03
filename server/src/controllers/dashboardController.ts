import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [[{ active_shipments }]] = await pool.execute('SELECT COUNT(*) as active_shipments FROM shipments WHERE status IN ("loading","in_transit","at_risk","recovery")') as any;
    const [[{ at_risk_shipments }]] = await pool.execute('SELECT COUNT(*) as at_risk_shipments FROM shipments WHERE status = "at_risk"') as any;
    const [[{ critical_alerts }]] = await pool.execute('SELECT COUNT(*) as critical_alerts FROM alerts WHERE severity = "critical" AND status = "new"') as any;
    const [[{ delayed_shipments }]] = await pool.execute('SELECT COUNT(*) as delayed_shipments FROM shipments WHERE expected_delivery < NOW() AND status != "delivered"') as any;
    const [[{ active_incidents }]] = await pool.execute('SELECT COUNT(*) as active_incidents FROM incidents WHERE status = "open"') as any;
    
    const [[{ estimated_loss_inr }]] = await pool.execute(
      'SELECT SUM(estimated_loss_value) as estimated_loss_inr FROM damage_records d JOIN incidents i ON d.incident_id = i.id WHERE i.status = "open"'
    ) as any;
    
    const [[{ avg_protection_score }]] = await pool.execute('SELECT AVG(overall_score) as avg_protection_score FROM protection_scores') as any;
    
    const [[{ total_recovered_shipments }]] = await pool.execute('SELECT COUNT(*) as total_recovered_shipments FROM shipments WHERE status = "delivered" AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)') as any;

    res.json({
      success: true,
      data: {
        active_shipments,
        at_risk_shipments,
        critical_alerts,
        delayed_shipments,
        active_incidents,
        estimated_loss_inr: estimated_loss_inr || 0,
        avg_protection_score: avg_protection_score || 100,
        total_recovered_shipments
      }
    });
  } catch (error) { next(error); }
};

export const getDashboardCharts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const temperature_trend = Array.from({ length: 24 }).map((_, i) => ({ time: `${i}:00`, temp: 4 + Math.random() }));
    
    const [riskDistribution] = await pool.execute('SELECT risk_level as name, COUNT(*) as value FROM risk_predictions GROUP BY risk_level');
    
    const [recentAlerts] = await pool.execute(
      'SELECT a.*, s.shipment_code FROM alerts a JOIN shipments s ON a.shipment_id = s.id ORDER BY a.created_at DESC LIMIT 10'
    );
    
    const [recoveryStatus] = await pool.execute('SELECT status as name, COUNT(*) as value FROM rescue_actions GROUP BY status');

    res.json({
      success: true,
      data: {
        temperature_trend,
        risk_distribution: riskDistribution,
        recent_alerts: recentAlerts,
        recovery_status: recoveryStatus
      }
    });
  } catch (error) { next(error); }
};
