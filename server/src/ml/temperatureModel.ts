import fs from 'fs';
import path from 'path';

export interface TemperatureModel {
  objective: string;
  target: string;
  task: string;
  algorithm: string;
  selected_model: string;
  selection_rule: string;
  coefficients: Record<string, number>;
  split: any;
  metrics: any;
  test_residual_std: number;
  last_observed_year: number;
  last_observed_value: number;
  historical: { year: number; annual_mean_c: number; kind: string }[];
  forecast: { year: number; predicted_annual_mean_c: number; kind: string; method?: string }[];
  test_predictions: { year: number; actual: number; predicted: number; naive: number }[];
  notes: string[];
}

let model: TemperatureModel | null = null;

export function loadTemperatureModel(): TemperatureModel {
  if (model) return model;
  const file = path.join(__dirname, '../../models/temperature_forecast.json');
  if (!fs.existsSync(file)) {
    throw new Error('Trained model file is missing. Run python scripts/ingest_and_train.py');
  }
  model = JSON.parse(fs.readFileSync(file, 'utf8'));
  return model!;
}

export function forecastYear(year: number) {
  const m = loadTemperatureModel();
  if (!Number.isInteger(year) || year < 1903 || year > m.last_observed_year + 10) {
    const err: any = new Error(`year must be an integer between 1903 and ${m.last_observed_year + 10}`);
    err.status = 400;
    throw err;
  }
  const observed = m.historical.find((row) => row.year === year);
  if (observed) {
    return {
      year,
      predicted_annual_mean_c: observed.annual_mean_c,
      kind: 'observed',
      interval: null as { low: number; high: number } | null,
      explanation: `${year} is inside the historical series. The value shown is the recorded annual mean, not a forecast.`,
    };
  }
  const holdout = m.test_predictions.find((row) => row.year === year);
  if (holdout) {
    const half = 1.96 * m.test_residual_std;
    return {
      year,
      predicted_annual_mean_c: holdout.naive,
      actual_annual_mean_c: holdout.actual,
      kind: 'holdout_replay',
      interval: { low: round3(holdout.naive - half), high: round3(holdout.naive + half) },
      explanation: `Holdout replay using the selected ${m.selected_model} model. Actual ${year} mean was ${holdout.actual}°C.`,
    };
  }
  const stored = m.forecast.find((row) => row.year === year);
  const yhat = stored ? stored.predicted_annual_mean_c : m.last_observed_value;
  const half = 1.96 * m.test_residual_std;
  return {
    year,
    predicted_annual_mean_c: yhat,
    kind: 'forecast',
    interval: { low: round3(yhat - half), high: round3(yhat + half) },
    explanation: `Out-of-sample forecast after ${m.last_observed_year} using ${m.selected_model}. National mean only; not a city or shipment temperature.`,
  };
}

function round3(n: number) {
  return Math.round(n * 1000) / 1000;
}

export function exposureScore(input: {
  origin_heat?: number;
  dest_heat?: number;
  origin_risk?: string;
  dest_risk?: string;
  delay_risk?: string;
  sensitivity?: string;
  driving_hours?: number;
}) {
  const heat = Math.max(input.origin_heat || 0, input.dest_heat || 0);
  let score = 0;
  if (heat >= 40) score += 45;
  else if (heat >= 35) score += 32;
  else if (heat >= 30) score += 18;
  else score += 8;
  const delay = (input.delay_risk || '').toLowerCase();
  if (delay === 'high') score += 25;
  else if (delay === 'medium') score += 12;
  else score += 4;
  const sens = (input.sensitivity || '').toLowerCase();
  if (sens === 'critical') score += 20;
  else if (sens === 'high') score += 14;
  else if (sens === 'medium') score += 8;
  else score += 3;
  if ((input.driving_hours || 0) >= 18) score += 10;
  else if ((input.driving_hours || 0) >= 10) score += 5;
  score = Math.min(100, score);
  let level: 'low' | 'medium' | 'high' | 'critical' = 'low';
  if (score >= 75) level = 'critical';
  else if (score >= 55) level = 'high';
  else if (score >= 35) level = 'medium';
  return { score, level };
}
