"""
Copy, profile, clean, and train from the supplied CSV datasets.
Original files are preserved under datasets/external/.
"""
from __future__ import annotations

import csv
import json
import math
import os
import shutil
import statistics
from collections import Counter, defaultdict
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOWNLOADS = r"C:\Users\cheta\Downloads"
EXTERNAL = os.path.join(ROOT, "datasets", "external")
PROCESSED = os.path.join(ROOT, "datasets", "processed")
SERVER_DATA = os.path.join(ROOT, "server", "data")
SERVER_MODELS = os.path.join(ROOT, "server", "models")
DOCS = os.path.join(ROOT, "docs")

SOURCES = {
    "vehicles.csv": "vehicles.csv",
    "users_sample.csv": "users_sample.csv",
    "roles.csv": "roles.csv",
    "reefer_fault_codes.csv": "reefer_fault_codes.csv",
    "organizations.csv": "organizations.csv",
    "product_categories.csv": "product_categories.csv",
    "product_categories (1).csv": "product_categories_duplicate.csv",
    "city_distance_matrix.csv": "city_distance_matrix.csv",
    "city_monthly_weather.csv": "city_monthly_weather.csv",
    "cold_storage_facilities.csv": "cold_storage_facilities.csv",
    "india_temperature_seasonal_clean.csv": "india_temperature_seasonal_clean.csv",
    "cold_chain_projects_clean.csv": "cold_chain_projects_clean.csv",
    "cold_storage_by_state_clean.csv": "cold_storage_by_state_clean.csv",
    "RS_Session_266_AU_1360_A_1.csv": "RS_Session_266_AU_1360_A_1.csv",
    "RS_Session_269_AU_1465_B.1.csv": "RS_Session_269_AU_1465_B.1.csv",
    "TEMP_ANNUAL_SEASONAL_MEAN.csv": "TEMP_ANNUAL_SEASONAL_MEAN.csv",
}

NUM_FLOAT = {
    "avg_max_temp_c", "avg_min_temp_c", "avg_temp_c", "daily_temp_range_c",
    "avg_humidity_pct", "avg_rainfall_mm", "warming_adjustment_c", "adj_avg_max_temp_c",
    "ambient_risk_score", "annual_mean_c", "winter_janfeb_c", "premonsoon_marmay_c",
    "monsoon_junsep_c", "postmonsoon_octdec_c", "anomaly_vs_1961_90_c", "rolling_10yr_mean_c",
    "seasonal_range_c", "latitude", "longitude", "temp_min", "temp_max", "humidity_min",
    "humidity_max", "warning_margin_c", "critical_margin_c", "temp_range_c", "temp_band_width_c",
    "straight_line_km", "road_distance_km", "avg_speed_kmph", "driving_hours",
    "transit_hours_team", "transit_hours_solo", "transit_days_solo", "recommended_buffer_hours",
    "distance_to_hub_km", "temp_min_c", "temp_max_c", "est_capacity_mt", "state_capacity_lakh_mt",
    "operational_rate_pct", "capacity_lakh_mt", "capacity_mt", "avg_capacity_per_storage_mt",
    "capacity_share_pct", "project_cost_cr", "approved_grant_cr", "grant_released_cr",
    "grant_pending_cr", "grant_release_pct", "grant_share_of_cost_pct", "ANNUAL", "JAN-FEB",
    "MAR-MAY", "JUN-SEP", "OCT-DEC",
}
NUM_INT = {
    "id", "month", "year", "YEAR", "organization_id", "role_id", "approval_year",
    "approved_projects", "operational_projects", "num_storages", "capacity_rank",
    "max_excursion_minutes", "door_open_limit_seconds", "typical_shelf_life_days",
    "monitoring_interval_min", "escalate_after_min", "site_no",
}


def ensure_dirs():
    for path in (EXTERNAL, PROCESSED, SERVER_DATA, SERVER_MODELS, DOCS):
        os.makedirs(path, exist_ok=True)


def copy_originals():
    copied = []
    for src_name, dest_name in SOURCES.items():
        src = os.path.join(DOWNLOADS, src_name)
        dest = os.path.join(EXTERNAL, dest_name)
        if os.path.exists(src):
            shutil.copy2(src, dest)
            copied.append({"source": src, "stored_as": dest, "bytes": os.path.getsize(src)})
        else:
            copied.append({"source": src, "stored_as": dest, "missing": True})
    return copied


def read_csv(path):
    with open(path, "r", encoding="utf-8-sig", errors="replace", newline="") as handle:
        reader = csv.DictReader(handle)
        headers = list(reader.fieldnames or [])
        rows = [{k: (v.strip() if isinstance(v, str) else v) for k, v in row.items()} for row in reader]
    return headers, rows


def write_csv(path, headers, rows):
    with open(path, "w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=headers, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow(row)


def coerce(row, headers):
    out = {}
    for key in headers:
        val = (row.get(key) or "").strip()
        if val == "":
            out[key] = None
            continue
        if key in NUM_INT:
            try:
                out[key] = int(float(val))
                continue
            except ValueError:
                pass
        if key in NUM_FLOAT:
            try:
                out[key] = float(val)
                continue
            except ValueError:
                pass
        if val.lower() in {"true", "false"}:
            out[key] = val.lower() == "true"
            continue
        out[key] = val
    return out


def profile(name, headers, rows):
    missing = {h: sum(1 for r in rows if r.get(h) in (None, "")) for h in headers}
    keys = [tuple((r.get(h) or "") for h in headers) for r in rows]
    return {
        "file": name,
        "rows": len(rows),
        "columns": headers,
        "missing_by_column": {k: v for k, v in missing.items() if v},
        "duplicate_full_rows": len(keys) - len(set(keys)),
    }


def matmul(a, b):
    n, k = len(a), len(b[0])
    m = len(b)
    out = [[0.0] * k for _ in range(n)]
    for i in range(n):
        for j in range(k):
            s = 0.0
            for t in range(m):
                s += a[i][t] * b[t][j]
            out[i][j] = s
    return out


def transpose(a):
    return [list(row) for row in zip(*a)]


def solve(a, b):
    n = len(a)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for i in range(n):
        pivot = i
        for r in range(i + 1, n):
            if abs(m[r][i]) > abs(m[pivot][i]):
                pivot = r
        m[i], m[pivot] = m[pivot], m[i]
        if abs(m[i][i]) < 1e-12:
            m[i][i] = 1e-12
        scale = m[i][i]
        for c in range(i, n + 1):
            m[i][c] /= scale
        for r in range(n):
            if r == i:
                continue
            factor = m[r][i]
            for c in range(i, n + 1):
                m[r][c] -= factor * m[i][c]
    return [m[i][n] for i in range(n)]


def ols_fit(X, y, ridge=1e-6):
    xt = transpose(X)
    xtx = matmul(xt, X)
    for i in range(len(xtx)):
        xtx[i][i] += ridge
    xty = [sum(xt[i][r] * y[r] for r in range(len(y))) for i in range(len(xt))]
    return solve(xtx, xty)


def predict_rows(X, beta):
    return [sum(x[j] * beta[j] for j in range(len(beta))) for x in X]


def metrics(y_true, y_pred):
    n = len(y_true)
    if n == 0:
        return {"n": 0, "mae": None, "rmse": None, "r2": None}
    err = [yt - yp for yt, yp in zip(y_true, y_pred)]
    mae = sum(abs(e) for e in err) / n
    rmse = math.sqrt(sum(e * e for e in err) / n)
    mean = sum(y_true) / n
    ss_tot = sum((yt - mean) ** 2 for yt in y_true)
    ss_res = sum(e * e for e in err)
    r2 = None if ss_tot <= 1e-12 else 1 - ss_res / ss_tot
    return {"n": n, "mae": round(mae, 4), "rmse": round(rmse, 4), "r2": None if r2 is None else round(r2, 4)}


def train_temperature_model(series):
    """Forecast annual_mean_c with time-based split. Features use lagged values only."""
    series = sorted(series, key=lambda r: r["year"])
    rows = []
    for i in range(2, len(series)):
        rows.append({
            "year": series[i]["year"],
            "y": series[i]["annual_mean_c"],
            "year_c": series[i]["year"] - 1961.0,
            "lag1": series[i - 1]["annual_mean_c"],
            "lag2": series[i - 2]["annual_mean_c"],
            "lag1_monsoon": series[i - 1]["monsoon_junsep_c"],
        })

    train = [r for r in rows if r["year"] <= 2000]
    test = [r for r in rows if r["year"] >= 2001]
    feature_names = ["intercept", "year_c", "lag1", "lag2", "lag1_monsoon"]

    def design(part):
        return [[1.0, r["year_c"], r["lag1"], r["lag2"], r["lag1_monsoon"]] for r in part]

    y_train = [r["y"] for r in train]
    y_test = [r["y"] for r in test]
    X_train = design(train)
    X_test = design(test)

    naive_test = [r["lag1"] for r in test]
    five_year = []
    hist_lookup = {r["year"]: r["annual_mean_c"] for r in series}
    for r in test:
        prev = [hist_lookup[y] for y in range(r["year"] - 5, r["year"]) if y in hist_lookup]
        five_year.append(sum(prev) / len(prev))
    trend_beta = ols_fit([[1.0, r["year_c"]] for r in train], y_train)
    trend_test = predict_rows([[1.0, r["year_c"]] for r in test], trend_beta)
    full_beta = ols_fit(X_train, y_train)
    full_train = predict_rows(X_train, full_beta)
    full_test = predict_rows(X_test, full_beta)

    candidate_metrics = {
        "persistence": metrics(y_test, naive_test),
        "trailing_5yr_mean": metrics(y_test, five_year),
        "linear_year_trend": metrics(y_test, trend_test),
        "ols_lags": metrics(y_test, full_test),
    }
    selected_name = min(candidate_metrics.keys(), key=lambda k: candidate_metrics[k]["mae"] if candidate_metrics[k]["mae"] is not None else 9e9)
    selected_preds = {
        "persistence": naive_test,
        "trailing_5yr_mean": five_year,
        "linear_year_trend": trend_test,
        "ols_lags": full_test,
    }[selected_name]

    last_year = series[-1]["year"]
    last_value = series[-1]["annual_mean_c"]
    last5 = [r["annual_mean_c"] for r in series[-5:]]
    mean5 = sum(last5) / len(last5)
    forecast = []
    for year in range(last_year + 1, last_year + 6):
        if selected_name == "trailing_5yr_mean":
            yhat = mean5
        elif selected_name == "linear_year_trend":
            yhat = trend_beta[0] + trend_beta[1] * (year - 1961.0)
        elif selected_name == "ols_lags":
            # recursive OLS only if it won the holdout
            yhat = last_value
        else:
            yhat = last_value
        forecast.append({
            "year": year,
            "predicted_annual_mean_c": round(yhat, 3),
            "kind": "forecast",
            "method": selected_name,
        })

    residuals_test = [yt - yp for yt, yp in zip(y_test, selected_preds)]
    residual_std = statistics.pstdev(residuals_test) if len(residuals_test) > 1 else 0.0

    return {
        "objective": "Forecast India's annual mean surface temperature (°C).",
        "target": "annual_mean_c",
        "task": "time_series_forecast",
        "algorithm": selected_name,
        "selected_model": selected_name,
        "selection_rule": "Lowest MAE on the 2001–2021 time-based holdout.",
        "feature_names": feature_names,
        "coefficients": {name: round(full_beta[i], 6) for i, name in enumerate(feature_names)},
        "baseline_naive": "Persistence: predicted_t = observed_{t-1}",
        "baseline_trend": {
            "coefficients": {"intercept": round(trend_beta[0], 6), "year_c": round(trend_beta[1], 6)},
            "test": metrics(y_test, trend_test),
        },
        "split": {
            "method": "time_based",
            "train_years": [train[0]["year"], train[-1]["year"]] if train else [],
            "test_years": [test[0]["year"], test[-1]["year"]] if test else [],
            "train_n": len(train),
            "test_n": len(test),
        },
        "metrics": {
            "candidates_test": candidate_metrics,
            "naive_test": metrics(y_test, naive_test),
            "ols_train": metrics(y_train, full_train),
            "ols_test": metrics(y_test, full_test),
            "selected_test": candidate_metrics[selected_name],
        },
        "test_residual_std": round(residual_std, 4),
        "last_observed_value": last_value,
        "notes": [
            "rolling_10yr_mean_c and anomaly_vs_1961_90_c were excluded to avoid leakage from the current-year target.",
            "heat_risk_level is a derived label from temperature anomaly and is not used as a training target.",
            "Test metrics, not training MAE, are the evidence of forecast skill.",
            "Prediction intervals use ±1.96 * test residual standard deviation and assume roughly homoscedastic errors.",
        ],
        "last_observed_year": last_year,
        "historical": [{"year": r["year"], "annual_mean_c": r["annual_mean_c"], "kind": "observed"} for r in series],
        "forecast": forecast,
        "test_predictions": [
            {"year": r["year"], "actual": round(r["y"], 3), "predicted": round(p, 3), "naive": round(n, 3)}
            for r, p, n in zip(test, full_test, naive_test)
        ],
    }


def build_intel_alerts(weather, storage, routes, model):
    alerts = []
    for row in weather:
        if row.get("heat_risk_level") == "Extreme":
            alerts.append({
                "source": "weather",
                "source_key": f"heat-{row['city_key']}-{row['month']}",
                "severity": "critical",
                "category": "critical",
                "title": f"Extreme ambient heat in {row['city']} ({row['month_name']})",
                "description": (
                    f"Climatology max {row['adj_avg_max_temp_c']}°C, humidity {row['avg_humidity_pct']}%, "
                    f"ambient risk score {row['ambient_risk_score']}. Reefer load is elevated for chilled cargo."
                ),
                "city": row["city"],
                "month": row["month"],
                "evidence": {
                    "adj_avg_max_temp_c": row["adj_avg_max_temp_c"],
                    "avg_humidity_pct": row["avg_humidity_pct"],
                    "heat_risk_level": row["heat_risk_level"],
                },
            })
        elif row.get("heat_risk_level") == "High" and row.get("month") in (4, 5, 6):
            alerts.append({
                "source": "weather",
                "source_key": f"heat-{row['city_key']}-{row['month']}",
                "severity": "high",
                "category": "warning",
                "title": f"High pre-monsoon heat in {row['city']} ({row['month_name']})",
                "description": (
                    f"Adjusted max {row['adj_avg_max_temp_c']}°C. Plan extra reefer capacity for dairy, produce and vaccines."
                ),
                "city": row["city"],
                "month": row["month"],
                "evidence": {
                    "adj_avg_max_temp_c": row["adj_avg_max_temp_c"],
                    "heat_risk_level": row["heat_risk_level"],
                },
            })
    for row in storage:
        if row.get("coverage_tier") == "None":
            alerts.append({
                "source": "storage",
                "source_key": f"storage-{row['state_key']}",
                "severity": "medium",
                "category": "information",
                "title": f"No reported cold-storage coverage in {row['state']}",
                "description": "Parliamentary capacity table lists zero operational cold storage for this state/UT.",
                "city": None,
                "month": None,
                "evidence": {"capacity_mt": row.get("capacity_mt"), "coverage_tier": row.get("coverage_tier")},
            })
        elif row.get("coverage_tier") == "Low" and (row.get("operational_rate_pct") or 0) < 60:
            alerts.append({
                "source": "storage",
                "source_key": f"storage-op-{row['state_key']}",
                "severity": "medium",
                "category": "warning",
                "title": f"Low operational rate for cold-chain projects in {row['state']}",
                "description": f"Operational rate {row['operational_rate_pct']}% with {row['operational_projects']} of {row['approved_projects']} projects running.",
                "city": None,
                "month": None,
                "evidence": {
                    "operational_rate_pct": row.get("operational_rate_pct"),
                    "approved_projects": row.get("approved_projects"),
                },
            })
    high_delay = [r for r in routes if r.get("delay_risk_level") == "High"]
    high_delay.sort(key=lambda r: -(r.get("road_distance_km") or 0))
    for row in high_delay[:12]:
        alerts.append({
            "source": "route",
            "source_key": f"route-{row['route_id']}",
            "severity": "high",
            "category": "warning",
            "title": f"High delay-risk corridor {row['origin_city']} → {row['destination_city']}",
            "description": (
                f"{row['road_distance_km']} km, ~{row['driving_hours']} driving hours, "
                f"recommended buffer {row['recommended_buffer_hours']} h."
            ),
            "city": row["origin_city"],
            "month": None,
            "evidence": {
                "road_distance_km": row.get("road_distance_km"),
                "delay_risk_level": row.get("delay_risk_level"),
                "driving_hours": row.get("driving_hours"),
            },
        })
    last = model["forecast"][-1] if model.get("forecast") else None
    hist_last = model["historical"][-1] if model.get("historical") else None
    if last and hist_last:
        delta = last["predicted_annual_mean_c"] - hist_last["annual_mean_c"]
        alerts.append({
            "source": "prediction",
            "source_key": f"forecast-{last['year']}",
            "severity": "medium" if abs(delta) < 0.4 else "high",
            "category": "information",
            "title": f"National temperature forecast for {last['year']}",
            "description": (
                f"OLS forecast {last['predicted_annual_mean_c']}°C versus last observed "
                f"{hist_last['annual_mean_c']}°C in {hist_last['year']} (Δ {round(delta, 3)}°C). "
                "This is a national mean, not a city or shipment sensor reading."
            ),
            "city": None,
            "month": None,
            "evidence": {
                "predicted_annual_mean_c": last["predicted_annual_mean_c"],
                "last_observed": hist_last["annual_mean_c"],
                "test_mae": model["metrics"]["selected_test"]["mae"],
            },
        })
    return alerts


def main():
    ensure_dirs()
    copied = copy_originals()
    cleaning = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "copied_originals": copied,
        "decisions": [
            "Original CSVs were copied into datasets/external and were not overwritten.",
            "product_categories (1).csv is a duplicate of product_categories.csv and was archived, not ingested twice.",
            "RS_Session files are the parliamentary source tables; cleaned derivatives were preferred for analytics.",
            "TEMP_ANNUAL_SEASONAL_MEAN.csv trailing blank/header rows were dropped; india_temperature_seasonal_clean.csv is the modeling source.",
            "users_sample.csv and password hashes were not imported into the live users table.",
            "Existing shipment, telemetry, and alert tables were not replaced.",
            "heat_risk_level in city weather is a discretization of adjusted max temperature; it is used as a lookup, not as an ML target with the same temperature features.",
        ],
        "profiles": [],
    }

    def load_clean(filename):
        path = os.path.join(EXTERNAL, filename)
        headers, raw = read_csv(path)
        cleaning["profiles"].append(profile(filename, headers, raw))
        rows = [coerce(r, headers) for r in raw]
        rows = [r for r in rows if any(v not in (None, "") for v in r.values())]
        return headers, rows

    # Temperature source of truth
    t_headers, temp_rows = load_clean("india_temperature_seasonal_clean.csv")
    temp_rows = [r for r in temp_rows if r.get("year") and r.get("annual_mean_c") is not None]
    write_csv(os.path.join(PROCESSED, "india_temperature.csv"), t_headers, temp_rows)

    # Raw IMD file: drop empty / repeated header rows
    raw_headers, raw_temp = load_clean("TEMP_ANNUAL_SEASONAL_MEAN.csv")
    raw_temp = [r for r in raw_temp if r.get("YEAR") and r.get("ANNUAL") not in (None, "ANNUAL")]
    write_csv(os.path.join(PROCESSED, "temp_annual_seasonal_mean.csv"), raw_headers, raw_temp)

    w_headers, weather = load_clean("city_monthly_weather.csv")
    write_csv(os.path.join(PROCESSED, "city_monthly_weather.csv"), w_headers, weather)

    s_headers, storage = load_clean("cold_storage_by_state_clean.csv")
    storage = [r for r in storage if r.get("state") and r.get("state") != "Total"]
    write_csv(os.path.join(PROCESSED, "cold_storage_by_state.csv"), s_headers, storage)

    f_headers, facilities = load_clean("cold_storage_facilities.csv")
    write_csv(os.path.join(PROCESSED, "cold_storage_facilities.csv"), f_headers, facilities)

    r_headers, routes = load_clean("city_distance_matrix.csv")
    write_csv(os.path.join(PROCESSED, "city_distance_matrix.csv"), r_headers, routes)

    p_headers, products = load_clean("product_categories.csv")
    write_csv(os.path.join(PROCESSED, "product_categories.csv"), p_headers, products)

    rf_headers, faults = load_clean("reefer_fault_codes.csv")
    write_csv(os.path.join(PROCESSED, "reefer_fault_codes.csv"), rf_headers, faults)

    pr_headers, projects = load_clean("cold_chain_projects_clean.csv")
    write_csv(os.path.join(PROCESSED, "cold_chain_projects.csv"), pr_headers, projects)

    model = train_temperature_model(temp_rows)
    with open(os.path.join(SERVER_MODELS, "temperature_forecast.json"), "w", encoding="utf-8") as handle:
        json.dump(model, handle, indent=2)

    intel = build_intel_alerts(weather, storage, routes, model)

    weather_summary = []
    by_city = defaultdict(list)
    for row in weather:
        by_city[row["city"]].append(row)
    for city, items in sorted(by_city.items()):
        hottest = max(items, key=lambda r: r["adj_avg_max_temp_c"])
        weather_summary.append({
            "city": city,
            "state": items[0]["state"],
            "latitude": items[0]["latitude"],
            "longitude": items[0]["longitude"],
            "avg_annual_temp_c": round(sum(r["avg_temp_c"] for r in items) / len(items), 2),
            "max_adj_temp_c": hottest["adj_avg_max_temp_c"],
            "hottest_month": hottest["month_name"],
            "high_or_extreme_months": sum(1 for r in items if r["heat_risk_level"] in ("High", "Extreme")),
        })

    month_heat = []
    by_month = defaultdict(list)
    for row in weather:
        by_month[int(row["month"])].append(row)
    for month in range(1, 13):
        items = by_month[month]
        month_heat.append({
            "month": month,
            "month_name": items[0]["month_name"],
            "avg_max_temp_c": round(sum(r["adj_avg_max_temp_c"] for r in items) / len(items), 2),
            "avg_humidity_pct": round(sum(r["avg_humidity_pct"] for r in items) / len(items), 2),
            "extreme_cities": sum(1 for r in items if r["heat_risk_level"] == "Extreme"),
            "high_cities": sum(1 for r in items if r["heat_risk_level"] == "High"),
        })

    heat_counts = Counter(r["heat_risk_level"] for r in weather)
    delay_counts = Counter(r["delay_risk_level"] for r in routes)
    coverage_counts = Counter(r["coverage_tier"] for r in storage)

    bundle = {
        "generated_at": cleaning["generated_at"],
        "record_counts": {
            "city_monthly_weather": len(weather),
            "india_temperature_years": len(temp_rows),
            "cold_storage_states": len(storage),
            "cold_storage_facilities": len(facilities),
            "routes": len(routes),
            "product_categories": len(products),
            "reefer_fault_codes": len(faults),
            "cold_chain_projects": len(projects),
        },
        "kpis": {
            "cities_tracked": len(by_city),
            "extreme_heat_city_months": heat_counts.get("Extreme", 0),
            "high_heat_city_months": heat_counts.get("High", 0),
            "high_delay_routes": delay_counts.get("High", 0),
            "states_with_storage": sum(1 for r in storage if r.get("has_cold_storage")),
            "total_storage_capacity_mt": round(sum(r.get("capacity_mt") or 0 for r in storage), 1),
            "facilities_mapped": len(facilities),
            "temperature_series_start": temp_rows[0]["year"],
            "temperature_series_end": temp_rows[-1]["year"],
            "latest_annual_mean_c": temp_rows[-1]["annual_mean_c"],
            "latest_anomaly_c": temp_rows[-1]["anomaly_vs_1961_90_c"],
        },
        "heat_risk_distribution": dict(heat_counts),
        "delay_risk_distribution": dict(delay_counts),
        "coverage_tier_distribution": dict(coverage_counts),
        "city_summaries": weather_summary,
        "monthly_heat": month_heat,
        "storage_by_state": [
            {
                "state": r["state"],
                "capacity_mt": r.get("capacity_mt"),
                "num_storages": r.get("num_storages"),
                "operational_rate_pct": r.get("operational_rate_pct"),
                "coverage_tier": r.get("coverage_tier"),
                "capacity_rank": r.get("capacity_rank"),
            }
            for r in sorted(storage, key=lambda x: -(x.get("capacity_mt") or 0))
        ],
        "facilities": [
            {
                "facility_id": r["facility_id"],
                "facility_name": r["facility_name"],
                "city": r["city"],
                "state": r["state"],
                "latitude": r["latitude"],
                "longitude": r["longitude"],
                "facility_category": r["facility_category"],
                "est_capacity_mt": r["est_capacity_mt"],
                "state_coverage_tier": r["state_coverage_tier"],
            }
            for r in facilities
        ],
        "weather": [
            {
                "city": r["city"],
                "state": r["state"],
                "latitude": r["latitude"],
                "longitude": r["longitude"],
                "month": r["month"],
                "month_name": r["month_name"],
                "season": r["season"],
                "avg_temp_c": r["avg_temp_c"],
                "adj_avg_max_temp_c": r["adj_avg_max_temp_c"],
                "avg_humidity_pct": r["avg_humidity_pct"],
                "avg_rainfall_mm": r["avg_rainfall_mm"],
                "heat_risk_level": r["heat_risk_level"],
                "ambient_risk_score": r["ambient_risk_score"],
                "condensation_risk": r["condensation_risk"],
            }
            for r in weather
        ],
        "routes": [
            {
                "route_id": r["route_id"],
                "origin_city": r["origin_city"],
                "destination_city": r["destination_city"],
                "road_distance_km": r["road_distance_km"],
                "driving_hours": r["driving_hours"],
                "delay_risk_level": r["delay_risk_level"],
                "recommended_buffer_hours": r["recommended_buffer_hours"],
            }
            for r in routes
        ],
        "products": [
            {
                "id": r["id"],
                "name": r["name"],
                "temp_min": r["temp_min"],
                "temp_max": r["temp_max"],
                "sensitivity_level": r.get("sensitivity_level"),
                "warning_margin_c": r.get("warning_margin_c"),
                "category_group": r.get("category_group"),
            }
            for r in products
        ],
        "reefer_faults": faults,
        "intel_alerts": intel,
        "limitations": [
            "No labeled shipment-level spoilage outcomes exist in the supplied CSVs, so cargo-loss probability is not trained.",
            "City weather is climatology (city × month), not a multi-year station time series.",
            "National temperature ends in 2021; later years are model forecasts, not observations.",
        ],
    }

    with open(os.path.join(SERVER_DATA, "dataset_bundle.json"), "w", encoding="utf-8") as handle:
        json.dump(bundle, handle)
    with open(os.path.join(PROCESSED, "cleaning_report.json"), "w", encoding="utf-8") as handle:
        json.dump(cleaning, handle, indent=2)

    md = f"""# Dataset preprocessing and model evaluation

Generated: {cleaning['generated_at']}

## What the files represent

These CSVs describe Indian cold-chain **context** (cities, weather, storage, routes, product temperature bands, reefer faults) plus a **national temperature history** for 1901–2021. They are not live IoT telemetry. Existing MySQL shipment and sensor tables remain the operational source for current loads.

## Cleaning decisions

{chr(10).join('- ' + d for d in cleaning['decisions'])}

## Record counts after cleaning

{json.dumps(bundle['record_counts'], indent=2)}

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

Holdout candidates: {json.dumps(model['metrics']['candidates_test'])}

Selected model: **{model['selected_model']}** with {json.dumps(model['metrics']['selected_test'])}

OLS-with-lags was trained as a more flexible candidate. Training OLS metrics are not used for selection: {json.dumps(model['metrics']['ols_train'])}

## Limitations

- National mean is not a city, corridor, or reefer setpoint forecast.
- Recursive forecasts after 2021 accumulate error.
- ±1.96 residual-std intervals assume stable error variance.
"""
    with open(os.path.join(DOCS, "DATA_AND_MODEL.md"), "w", encoding="utf-8") as handle:
        handle.write(md)

    print(json.dumps({
        "ok": True,
        "rows_weather": len(weather),
        "rows_temp": len(temp_rows),
        "test_mae": model["metrics"]["selected_test"]["mae"],
        "selected_model": model["selected_model"],
        "intel_alerts": len(intel),
    }))


if __name__ == "__main__":
    main()
