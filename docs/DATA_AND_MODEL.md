# Dataset preprocessing and model evaluation

Generated: 2026-10-16T08:17:49.800663+00:00

## What the files represent

These CSVs describe Indian cold-chain **context** (cities, weather, storage, routes, product temperature bands, reefer faults) plus a **national temperature history** for 1901–2021. They are not live IoT telemetry. Existing MySQL shipment and sensor tables remain the operational source for current loads.

## Cleaning decisions

- Original CSVs were copied into datasets/external and were not overwritten.
- product_categories (1).csv is a duplicate of product_categories.csv and was archived, not ingested twice.
- RS_Session files are the parliamentary source tables; cleaned derivatives were preferred for analytics.
- TEMP_ANNUAL_SEASONAL_MEAN.csv trailing blank/header rows were dropped; india_temperature_seasonal_clean.csv is the modeling source.
- users_sample.csv and password hashes were not imported into the live users table.
- Existing shipment, telemetry, and alert tables were not replaced.
- heat_risk_level in city weather is a discretization of adjusted max temperature; it is used as a lookup, not as an ML target with the same temperature features.

## Record counts after cleaning

{
  "city_monthly_weather": 300,
  "india_temperature_years": 121,
  "cold_storage_states": 36,
  "cold_storage_facilities": 294,
  "routes": 600,
  "product_categories": 25,
  "reefer_fault_codes": 16,
  "cold_chain_projects": 284
}

## Prediction task selected

**Time-series forecast** of `annual_mean_c` (India annual mean temperature, °C) from `india_temperature_seasonal_clean.csv`.

Not selected:
- City `heat_risk_level` classification: the label is a direct bin of adjusted maximum temperature (Low < 30°C, Moderate 30–35, High 35–40, Extreme ≥ 40). Training on those temperatures would be leakage.
- Shipment spoilage / risk class: no outcome labels in the CSVs.
- Grant-release regression: `grant_release_pct` is determined by released vs approved amounts already in the same row.

## Features (no current-year leakage)

- intercept
- year centered at 1961
- lag-1 and lag-2 annual mean
- lag-1 monsoon (Jun–Sep) mean

## Split

Train: years ≤ 2000. Test: 2001–2021. Time-based only.

## Test results

Holdout candidates: {"persistence": {"n": 21, "mae": 0.1371, "rmse": 0.1829, "r2": -0.0021}, "trailing_5yr_mean": {"n": 21, "mae": 0.1455, "rmse": 0.1937, "r2": -0.1247}, "linear_year_trend": {"n": 21, "mae": 0.337, "rmse": 0.3774, "r2": -3.2676}, "ols_lags": {"n": 21, "mae": 0.3439, "rmse": 0.3761, "r2": -3.2388}}

Selected model: **persistence** with {"n": 21, "mae": 0.1371, "rmse": 0.1829, "r2": -0.0021}

OLS-with-lags was trained as a more flexible candidate. Training OLS metrics are not used for selection: {"n": 98, "mae": 0.1417, "rmse": 0.188, "r2": 0.3556}

## Limitations

- National mean is not a city, corridor, or reefer setpoint forecast.
- Recursive forecasts after 2021 accumulate error.
- ±1.96 residual-std intervals assume stable error variance.
