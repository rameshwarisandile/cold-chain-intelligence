import fs from 'fs';
import path from 'path';

export interface DatasetBundle {
  generated_at: string;
  record_counts: Record<string, number>;
  kpis: Record<string, number>;
  heat_risk_distribution: Record<string, number>;
  delay_risk_distribution: Record<string, number>;
  coverage_tier_distribution: Record<string, number>;
  city_summaries: any[];
  monthly_heat: any[];
  storage_by_state: any[];
  facilities: any[];
  weather: any[];
  routes: any[];
  products: any[];
  reefer_faults: any[];
  intel_alerts: any[];
  limitations: string[];
}

let cache: DatasetBundle | null = null;

function bundlePath() {
  return path.join(__dirname, '../../data/dataset_bundle.json');
}

export function loadDatasetBundle(): DatasetBundle {
  if (cache) return cache;
  const file = bundlePath();
  if (!fs.existsSync(file)) {
    throw new Error('Processed dataset bundle is missing. Run python scripts/ingest_and_train.py');
  }
  cache = JSON.parse(fs.readFileSync(file, 'utf8'));
  return cache!;
}

export function filterWeather(city?: string, month?: number, heat?: string) {
  const { weather } = loadDatasetBundle();
  return weather.filter((row) => {
    if (city && String(row.city).toLowerCase() !== city.toLowerCase()) return false;
    if (month && Number(row.month) !== Number(month)) return false;
    if (heat && String(row.heat_risk_level).toLowerCase() !== heat.toLowerCase()) return false;
    return true;
  });
}

export function findRoute(origin: string, destination: string) {
  const { routes } = loadDatasetBundle();
  const o = origin.toLowerCase();
  const d = destination.toLowerCase();
  return routes.find((row) => row.origin_city.toLowerCase() === o && row.destination_city.toLowerCase() === d) || null;
}

export function findProduct(idOrName: string | number) {
  const { products } = loadDatasetBundle();
  return products.find((row) => String(row.id) === String(idOrName) || String(row.name).toLowerCase() === String(idOrName).toLowerCase()) || null;
}

export function cityCoordsMap() {
  const map: Record<string, [number, number]> = {};
  for (const row of loadDatasetBundle().city_summaries) {
    if (row.latitude != null && row.longitude != null) {
      map[row.city] = [Number(row.latitude), Number(row.longitude)];
    }
  }
  return map;
}
