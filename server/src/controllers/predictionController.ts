import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { exposureScore, forecastYear, loadTemperatureModel } from '../ml/temperatureModel';
import { filterWeather, findProduct, findRoute, loadDatasetBundle } from '../services/datasetStore';

export const getModelReport = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const model = loadTemperatureModel();
    const bundle = loadDatasetBundle();
    res.json({
      success: true,
      data: {
        objective: model.objective,
        target: model.target,
        task: model.task,
        selected_model: model.selected_model,
        selection_rule: model.selection_rule,
        split: model.split,
        metrics: model.metrics,
        notes: model.notes,
        limitations: bundle.limitations,
        last_observed_year: model.last_observed_year,
        last_observed_value: model.last_observed_value,
        historical: model.historical,
        forecast: model.forecast,
        test_predictions: model.test_predictions,
        generated_at: new Date().toISOString(),
      },
    });
  } catch (error) { next(error); }
};

export const predictTemperature = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const yearRaw = req.body?.year ?? req.query?.year;
    if (yearRaw === undefined || yearRaw === null || yearRaw === '') {
      return res.status(400).json({ success: false, message: 'year is required' });
    }
    const year = Number(yearRaw);
    if (!Number.isFinite(year) || !Number.isInteger(year)) {
      return res.status(400).json({ success: false, message: 'year must be an integer' });
    }
    const result = forecastYear(year);
    const model = loadTemperatureModel();
    res.json({
      success: true,
      data: {
        ...result,
        unit: '°C',
        predicted_at: new Date().toISOString(),
        model: model.selected_model,
        holdout_mae: model.metrics.selected_test.mae,
        holdout_rmse: model.metrics.selected_test.rmse,
        holdout_r2: model.metrics.selected_test.r2,
      },
    });
  } catch (error) { next(error); }
};

export const predictExposure = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const origin_city = String(req.body?.origin_city || '').trim();
    const destination_city = String(req.body?.destination_city || '').trim();
    const month = Number(req.body?.month);
    const product = req.body?.product_id || req.body?.product_name;
    if (!origin_city || !destination_city) {
      return res.status(400).json({ success: false, message: 'origin_city and destination_city are required' });
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'month must be an integer from 1 to 12' });
    }
    const originWx = filterWeather(origin_city, month)[0];
    const destWx = filterWeather(destination_city, month)[0];
    if (!originWx || !destWx) {
      return res.status(404).json({
        success: false,
        message: 'No climatology row for that city and month. Use a city present in city_monthly_weather.csv.',
      });
    }
    const route = findRoute(origin_city, destination_city);
    const productRow = product ? findProduct(product) : null;
    const scored = exposureScore({
      origin_heat: originWx.adj_avg_max_temp_c,
      dest_heat: destWx.adj_avg_max_temp_c,
      origin_risk: originWx.heat_risk_level,
      dest_risk: destWx.heat_risk_level,
      delay_risk: route?.delay_risk_level,
      sensitivity: productRow?.sensitivity_level,
      driving_hours: route?.driving_hours,
    });
    res.json({
      success: true,
      data: {
        predicted_at: new Date().toISOString(),
        risk_level: scored.level,
        exposure_score: scored.score,
        method: 'Rule-based exposure score from climatology, route delay class, and product sensitivity. Not a trained spoilage classifier.',
        inputs: {
          origin_city,
          destination_city,
          month,
          origin_weather: originWx,
          destination_weather: destWx,
          route,
          product: productRow,
        },
        contributing_factors: [
          `${origin_city} ${originWx.month_name} adjusted max ${originWx.adj_avg_max_temp_c}°C (${originWx.heat_risk_level})`,
          `${destination_city} ${destWx.month_name} adjusted max ${destWx.adj_avg_max_temp_c}°C (${destWx.heat_risk_level})`,
          route ? `Route delay class ${route.delay_risk_level}, ${route.road_distance_km} km, ${route.driving_hours} h` : 'No matching corridor in the distance matrix',
          productRow ? `Product ${productRow.name} sensitivity ${productRow.sensitivity_level}, band ${productRow.temp_min} to ${productRow.temp_max}°C` : 'No product selected; sensitivity defaulted to low',
        ],
        limitations: [
          'This score does not use live reefer telemetry.',
          'There is no labeled cargo-loss target in the supplied CSVs, so this is not a machine-learning probability of spoilage.',
        ],
      },
    });
  } catch (error) { next(error); }
};
