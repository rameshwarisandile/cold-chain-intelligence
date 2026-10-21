import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { cityCoordsMap, filterWeather, loadDatasetBundle } from '../services/datasetStore';

export const getDatasetOverview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const bundle = loadDatasetBundle();
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const month = req.query.month ? Number(req.query.month) : undefined;
    const heat = typeof req.query.heat === 'string' ? req.query.heat : undefined;
    const weather = filterWeather(city, Number.isFinite(month as number) ? month : undefined, heat);
    res.json({
      success: true,
      data: {
        generated_at: bundle.generated_at,
        record_counts: bundle.record_counts,
        kpis: bundle.kpis,
        heat_risk_distribution: bundle.heat_risk_distribution,
        delay_risk_distribution: bundle.delay_risk_distribution,
        coverage_tier_distribution: bundle.coverage_tier_distribution,
        city_summaries: bundle.city_summaries,
        monthly_heat: bundle.monthly_heat,
        storage_by_state: bundle.storage_by_state,
        products: bundle.products,
        reefer_faults: bundle.reefer_faults,
        intel_alerts: bundle.intel_alerts.slice(0, 30),
        weather_rows: weather.length,
        weather: weather.slice(0, 400),
        cities: bundle.city_summaries.map((c: any) => c.city),
        coordinates: cityCoordsMap(),
        limitations: bundle.limitations,
      },
    });
  } catch (error) { next(error); }
};

export const getFacilities = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const bundle = loadDatasetBundle();
    res.json({ success: true, data: bundle.facilities });
  } catch (error) { next(error); }
};

export const getRoutes = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query.search || '').toLowerCase();
    let rows = loadDatasetBundle().routes;
    if (q) {
      rows = rows.filter((r: any) => `${r.origin_city} ${r.destination_city}`.toLowerCase().includes(q));
    }
    const sort = String(req.query.sort || 'road_distance_km');
    const riskRank: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    rows = sort === 'delay_risk_level'
      ? [...rows].sort((a: any, b: any) => (riskRank[a.delay_risk_level] ?? 4) - (riskRank[b.delay_risk_level] ?? 4))
      : [...rows].sort((a: any, b: any) => Number(b[sort] || 0) - Number(a[sort] || 0));
    res.json({ success: true, data: rows.slice(0, 100), total: rows.length });
  } catch (error) { next(error); }
};
