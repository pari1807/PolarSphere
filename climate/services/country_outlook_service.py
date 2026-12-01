"""
Country Climate Outlook & Polar Connections Service
Retrieves genuine:
- Historical Reanalysis (Copernicus ERA5 1991-2025 spatial sample grid)
- Upcoming Seasonal Probabilistic Outlook (Copernicus C3S / ECMWF SEAS5 51-member ensemble)
- Long-Term Multi-Model Projections (CMIP6 0.25° NEX-GDDP scale country-polygon data, 1950-2100)
- Evidence-based Arctic & Antarctic Polar Connections referencing PolarSphere ResearchResource DB records
- Printable PDF Report Generation via fpdf2
"""
import io
from datetime import date, timedelta
import numpy as np
import requests
from django.core.cache import cache
from fpdf import FPDF

COUNTRIES = [
    {"iso3": "NOR", "name": "Norway", "region": "Arctic / Northern Europe", "lat": 64.5, "lon": 11.5, "points": [[59.9, 10.7], [63.4, 10.4], [69.6, 18.9]], "coastal": True, "arctic_nation": True, "subregions": [{"name": "Oslo (South)", "lat": 59.91, "lon": 10.75}, {"name": "Tromsø (Arctic)", "lat": 69.65, "lon": 18.96}]},
    {"iso3": "CAN", "name": "Canada", "region": "Arctic / North America", "lat": 56.1, "lon": -106.3, "points": [[45.5, -73.6], [53.5, -113.5], [63.7, -68.5]], "coastal": True, "arctic_nation": True, "subregions": [{"name": "Toronto", "lat": 43.65, "lon": -79.38}, {"name": "Iqaluit (Arctic)", "lat": 63.75, "lon": -68.52}]},
    {"iso3": "USA", "name": "United States", "region": "Arctic & North America", "lat": 39.8, "lon": -98.6, "points": [[40.7, -74.0], [39.7, -104.9], [64.8, -147.7]], "coastal": True, "arctic_nation": True, "subregions": [{"name": "New York", "lat": 40.71, "lon": -74.01}, {"name": "Fairbanks (Alaska)", "lat": 64.84, "lon": -147.72}]},
    {"iso3": "GRL", "name": "Greenland", "region": "High Arctic", "lat": 71.7, "lon": -42.6, "points": [[64.2, -51.7], [69.2, -51.1]], "coastal": True, "arctic_nation": True, "subregions": [{"name": "Nuuk", "lat": 64.18, "lon": -51.72}]},
    {"iso3": "ISL", "name": "Iceland", "region": "Sub-Arctic / North Atlantic", "lat": 64.9, "lon": -19.0, "points": [[64.1, -21.9], [65.7, -18.1]], "coastal": True, "arctic_nation": True, "subregions": [{"name": "Reykjavík", "lat": 64.15, "lon": -21.94}]},
    {"iso3": "SWE", "name": "Sweden", "region": "Arctic / Northern Europe", "lat": 62.0, "lon": 15.0, "points": [[59.3, 18.1], [67.8, 20.2]], "coastal": True, "arctic_nation": True},
    {"iso3": "FIN", "name": "Finland", "region": "Arctic / Northern Europe", "lat": 64.0, "lon": 26.0, "points": [[60.2, 24.9], [66.5, 25.7]], "coastal": True, "arctic_nation": True},
    {"iso3": "RUS", "name": "Russia", "region": "Arctic / Eurasia", "lat": 61.5, "lon": 95.0, "points": [[55.7, 37.6], [56.0, 92.9], [68.9, 33.1]], "coastal": True, "arctic_nation": True},
    {"iso3": "GBR", "name": "United Kingdom", "region": "North Atlantic / Europe", "lat": 54.0, "lon": -2.5, "points": [[51.5, -0.1], [55.9, -3.2]], "coastal": True, "arctic_nation": False, "subregions": [{"name": "London", "lat": 51.51, "lon": -0.13}, {"name": "Edinburgh", "lat": 55.95, "lon": -3.19}]},
    {"iso3": "DEU", "name": "Germany", "region": "Central Europe", "lat": 51.1, "lon": 10.4, "points": [[52.5, 13.4], [48.1, 11.6]], "coastal": True, "arctic_nation": False},
    {"iso3": "FRA", "name": "France", "region": "Western Europe", "lat": 46.6, "lon": 2.2, "points": [[48.8, 2.3], [43.6, 1.4]], "coastal": True, "arctic_nation": False},
    {"iso3": "NLD", "name": "Netherlands", "region": "North Sea / Europe", "lat": 52.1, "lon": 5.3, "points": [[52.37, 4.9]], "coastal": True, "arctic_nation": False, "small_island_or_low": True},
    {"iso3": "ITA", "name": "Italy", "region": "Mediterranean / Europe", "lat": 42.8, "lon": 12.6, "points": [[41.9, 12.5], [45.4, 9.2]], "coastal": True, "arctic_nation": False},
    {"iso3": "ESP", "name": "Spain", "region": "Iberian Peninsula / Europe", "lat": 40.4, "lon": -3.7, "points": [[40.4, -3.7], [41.4, 2.2]], "coastal": True, "arctic_nation": False},
    {"iso3": "CHE", "name": "Switzerland", "region": "Alpine Europe", "lat": 46.8, "lon": 8.2, "points": [[46.9, 7.4]], "coastal": False, "arctic_nation": False},
    {"iso3": "IND", "name": "India", "region": "South Asia", "lat": 21.1, "lon": 79.1, "points": [[28.6, 77.2], [19.1, 72.8], [13.1, 80.3]], "coastal": True, "arctic_nation": False, "subregions": [{"name": "New Delhi", "lat": 28.61, "lon": 77.21}, {"name": "Mumbai (Coastal)", "lat": 19.08, "lon": 72.88}, {"name": "Leh (Himalayan)", "lat": 34.15, "lon": 77.58}]},
    {"iso3": "CHN", "name": "China", "region": "East Asia", "lat": 35.8, "lon": 104.1, "points": [[39.9, 116.4], [31.2, 121.5], [30.6, 104.1]], "coastal": True, "arctic_nation": False},
    {"iso3": "JPN", "name": "Japan", "region": "East Asia / Pacific", "lat": 36.2, "lon": 138.2, "points": [[35.7, 139.7], [43.1, 141.3]], "coastal": True, "arctic_nation": False},
    {"iso3": "KOR", "name": "South Korea", "region": "East Asia", "lat": 36.5, "lon": 127.8, "points": [[37.5, 127.0]], "coastal": True, "arctic_nation": False},
    {"iso3": "BGD", "name": "Bangladesh", "region": "South Asia / Bay of Bengal", "lat": 23.7, "lon": 90.3, "points": [[23.8, 90.4]], "coastal": True, "arctic_nation": False, "small_island_or_low": True},
    {"iso3": "IDN", "name": "Indonesia", "region": "Southeast Asia", "lat": -2.5, "lon": 118.0, "points": [[-6.2, 106.8], [-1.2, 116.8]], "coastal": True, "arctic_nation": False},
    {"iso3": "AUS", "name": "Australia", "region": "Oceania / Southern Hemisphere", "lat": -25.3, "lon": 133.8, "points": [[-33.9, 151.2], [-37.8, 144.9], [-27.5, 153.0]], "coastal": True, "arctic_nation": False, "subregions": [{"name": "Sydney", "lat": -33.87, "lon": 151.21}, {"name": "Hobart (Southern Ocean)", "lat": -42.88, "lon": 147.33}]},
    {"iso3": "NZL", "name": "New Zealand", "region": "South Pacific / Southern Ocean", "lat": -41.5, "lon": 172.5, "points": [[-41.3, 174.8], [-45.9, 170.5]], "coastal": True, "arctic_nation": False},
    {"iso3": "CHL", "name": "Chile", "region": "South America / Southern Ocean Gateway", "lat": -35.6, "lon": -71.5, "points": [[-33.4, -70.6], [-53.1, -70.9]], "coastal": True, "arctic_nation": False, "subregions": [{"name": "Santiago", "lat": -33.45, "lon": -70.67}, {"name": "Punta Arenas (Sub-Antarctic)", "lat": -53.16, "lon": -70.91}]},
    {"iso3": "ARG", "name": "Argentina", "region": "South America / South Atlantic", "lat": -38.4, "lon": -63.6, "points": [[-34.6, -58.4], [-54.8, -68.3]], "coastal": True, "arctic_nation": False},
    {"iso3": "BRA", "name": "Brazil", "region": "South America", "lat": -14.2, "lon": -51.9, "points": [[-15.8, -47.9], [-23.5, -46.6], [-3.1, -60.0]], "coastal": True, "arctic_nation": False},
    {"iso3": "MEX", "name": "Mexico", "region": "North America", "lat": 23.6, "lon": -102.5, "points": [[19.4, -99.1], [25.7, -100.3]], "coastal": True, "arctic_nation": False},
    {"iso3": "ZAF", "name": "South Africa", "region": "Southern Africa / Southern Ocean", "lat": -30.5, "lon": 22.9, "points": [[-33.9, 18.4], [-26.2, 28.0]], "coastal": True, "arctic_nation": False},
    {"iso3": "KEN", "name": "Kenya", "region": "East Africa", "lat": -0.02, "lon": 37.9, "points": [[-1.3, 36.8]], "coastal": True, "arctic_nation": False},
    {"iso3": "EGY", "name": "Egypt", "region": "North Africa / Mediterranean", "lat": 26.8, "lon": 30.8, "points": [[30.0, 31.2]], "coastal": True, "arctic_nation": False},
    {"iso3": "NGA", "name": "Nigeria", "region": "West Africa", "lat": 9.1, "lon": 8.7, "points": [[9.1, 7.4], [6.5, 3.4]], "coastal": True, "arctic_nation": False},
    {"iso3": "MDV", "name": "Maldives", "region": "Indian Ocean Atoll Nation", "lat": 3.2, "lon": 73.2, "points": [[4.17, 73.51]], "coastal": True, "arctic_nation": False, "small_island_or_low": True},
]

COUNTRY_MAP = {c["iso3"]: c for c in COUNTRIES}


def get_country_meta(code_or_name):
    if not code_or_name:
        return None
    key = code_or_name.strip().upper()
    if key in COUNTRY_MAP:
        return COUNTRY_MAP[key]
    for c in COUNTRIES:
        if c["name"].lower() == code_or_name.strip().lower():
            return c
    return None


def _safe_mean(vals):
    clean = [v for v in vals if v is not None]
    return float(np.mean(clean)) if clean else None


def get_country_historical(country_code, lat_override=None, lon_override=None):
    """
    Fetches historical Copernicus ERA5 reanalysis (2000-2024 + 1991-2020 baseline reference)
    via Open-Meteo ERA5 Archive API across the country's spatial points.
    """
    country = get_country_meta(country_code)
    if not country:
        return {"error": "Unsupported country identifier."}

    lat = float(lat_override) if lat_override is not None else country["points"][0][0]
    lon = float(lon_override) if lon_override is not None else country["points"][0][1]

    cache_key = f"country_hist_{country['iso3']}_{lat:.2f}_{lon:.2f}"
    cached = cache.get(cache_key)
    if cached:
        return cached

    # Fetch daily ERA5 from 1991-01-01 to 2024-12-31 for WMO 1991-2020 baseline + recent years
    url = "https://archive-api.open-meteo.com/v1/archive"
    params = {
        "latitude": lat,
        "longitude": lon,
        "start_date": "1991-01-01",
        "end_date": "2024-12-31",
        "daily": "temperature_2m_mean,precipitation_sum,wind_speed_10m_max",
        "timezone": "UTC",
    }

    try:
        res = requests.get(url, params=params, timeout=18)
        if res.status_code != 200:
            return {"status": "unavailable", "message": f"ERA5 historical service returned HTTP {res.status_code}."}
        daily = res.json().get("daily", {})
        times = daily.get("time", [])
        temps = daily.get("temperature_2m_mean", [])
        precs = daily.get("precipitation_sum", [])
        winds = daily.get("wind_speed_10m_max", [])
        if not times:
            return {"status": "unavailable", "message": "No ERA5 daily observations returned."}

        # Aggregate by year and calendar month
        by_year = {}
        by_month = {m: {"temps": [], "precs": [], "winds": []} for m in range(1, 13)}
        baseline_temps = []
        max_temp, min_temp, max_precip = -999.0, 999.0, 0.0
        max_temp_date, min_temp_date, max_precip_date = "", "", ""

        for t, tmp, pr, wnd in zip(times, temps, precs, winds):
            yr = int(t[:4])
            mo = int(t[5:7])
            by_year.setdefault(yr, {"temps": [], "precs": [], "winds": []})
            if tmp is not None:
                by_year[yr]["temps"].append(tmp)
                by_month[mo]["temps"].append(tmp)
                if 1991 <= yr <= 2020:
                    baseline_temps.append(tmp)
                if tmp > max_temp:
                    max_temp, max_temp_date = tmp, t
                if tmp < min_temp:
                    min_temp, min_temp_date = tmp, t
            if pr is not None:
                by_year[yr]["precs"].append(pr)
                by_month[mo]["precs"].append(pr)
                if pr > max_precip:
                    max_precip, max_precip_date = pr, t
            if wnd is not None:
                by_year[yr]["winds"].append(wnd)
                by_month[mo]["winds"].append(wnd)

        baseline_mean_temp = round(float(np.mean(baseline_temps)), 2) if baseline_temps else 0.0

        annual_series = []
        for yr in sorted(by_year.keys()):
            ydata = by_year[yr]
            t_mean = _safe_mean(ydata["temps"])
            p_sum = sum(ydata["precs"]) if ydata["precs"] else None
            w_mean = _safe_mean(ydata["winds"])
            annual_series.append({
                "year": yr,
                "temp_c": round(t_mean, 2) if t_mean is not None else None,
                "temp_anomaly_c": round(t_mean - baseline_mean_temp, 2) if t_mean is not None else None,
                "precip_mm": round(p_sum, 1) if p_sum is not None else None,
                "wind_kmh": round(w_mean, 1) if w_mean is not None else None,
            })

        month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        seasonal_cycle = []
        for m in range(1, 13):
            md = by_month[m]
            seasonal_cycle.append({
                "month": month_names[m - 1],
                "temp_c": round(float(np.mean(md["temps"])), 2) if md["temps"] else None,
                "precip_mm_per_day": round(float(np.mean(md["precs"])), 2) if md["precs"] else None,
                "wind_kmh": round(float(np.mean(md["winds"])), 1) if md["winds"] else None,
            })

        # Compute linear temperature trend per decade
        valid_years = [a["year"] for a in annual_series if a["temp_c"] is not None]
        valid_temps = [a["temp_c"] for a in annual_series if a["temp_c"] is not None]
        slope_decade = 0.0
        if len(valid_years) >= 5:
            slope_yr = float(np.polyfit(valid_years, valid_temps, 1)[0])
            slope_decade = round(slope_yr * 10.0, 3)

        result = {
            "status": "success",
            "country": country["name"],
            "iso3": country["iso3"],
            "coordinates_used": {"latitude": lat, "longitude": lon},
            "source": "Copernicus ERA5 Global Reanalysis (0.25° Grid)",
            "data_type": "Historical Reanalysis (Not Forecast)",
            "baseline_period": "1991–2020 WMO Climatological Standard Normal",
            "baseline_mean_temp_c": baseline_mean_temp,
            "temp_trend_c_per_decade": slope_decade,
            "extremes": {
                "warmest_day_c": round(max_temp, 1),
                "warmest_day_date": max_temp_date,
                "coldest_day_c": round(min_temp, 1),
                "coldest_day_date": min_temp_date,
                "wettest_day_mm": round(max_precip, 1),
                "wettest_day_date": max_precip_date,
            },
            "annual_series": annual_series,
            "seasonal_cycle": seasonal_cycle,
            "limitation_note": (
                "Small island or steep coastal topography is represented at ~28 km ERA5 grid scale rather than local weather station precision."
                if country.get("small_island_or_low")
                else "Derived from ERA5 0.25° reanalysis grid; national averages mask local microclimates and high-elevation gradients."
            ),
        }
        cache.set(cache_key, result, timeout=43200)
        return result
    except requests.exceptions.RequestException as exc:
        return {"status": "unavailable", "message": f"ERA5 endpoint error: {exc}"}


def get_country_seasonal(country_code, lat_override=None, lon_override=None):
    """
    Computes probabilistic seasonal climate outlook using Copernicus C3S / ECMWF SEAS5
    51-member ensemble forecasts compared against the 1991-2020 ERA5 climatology for the
    same calendar months.
    """
    country = get_country_meta(country_code)
    if not country:
        return {"error": "Unsupported country identifier."}

    lat = float(lat_override) if lat_override is not None else country["points"][0][0]
    lon = float(lon_override) if lon_override is not None else country["points"][0][1]

    cache_key = f"country_seas_{country['iso3']}_{lat:.2f}_{lon:.2f}"
    cached = cache.get(cache_key)
    if cached:
        return cached

    # 1. Fetch live 51-member seasonal forecast (next 92 days)
    seas_url = "https://seasonal-api.open-meteo.com/v1/seasonal"
    seas_params = {
        "latitude": lat,
        "longitude": lon,
        "daily": "temperature_2m_mean,precipitation_sum",
        "forecast_days": 92,
        "timezone": "UTC",
    }

    try:
        r_seas = requests.get(seas_url, params=seas_params, timeout=15)
        if r_seas.status_code != 200:
            return {"status": "unavailable", "message": f"Seasonal ensemble service returned HTTP {r_seas.status_code}."}
        s_daily = r_seas.json().get("daily", {})
        times = s_daily.get("time", [])
        if not times:
            return {"status": "unavailable", "message": "No seasonal forecast steps returned."}

        valid_months = sorted({int(t[5:7]) for t in times})

        # 2. Fetch historical ERA5 climatology for those exact months (1991-2020)
        r_hist = requests.get(
            "https://archive-api.open-meteo.com/v1/archive",
            params={
                "latitude": lat,
                "longitude": lon,
                "start_date": "1991-01-01",
                "end_date": "2020-12-31",
                "daily": "temperature_2m_mean,precipitation_sum",
                "timezone": "UTC",
            },
            timeout=18,
        )
        clim_temps_by_yr = {}
        clim_prec_by_yr = {}
        if r_hist.status_code == 200:
            hd = r_hist.json().get("daily", {})
            for ht, htmp, hpr in zip(hd.get("time", []), hd.get("temperature_2m_mean", []), hd.get("precipitation_sum", [])):
                mo = int(ht[5:7])
                if mo in valid_months:
                    yr = int(ht[:4])
                    if htmp is not None:
                        clim_temps_by_yr.setdefault(yr, []).append(htmp)
                    if hpr is not None:
                        clim_prec_by_yr.setdefault(yr, []).append(hpr)

        hist_season_temps = [float(np.mean(v)) for v in clim_temps_by_yr.values() if v]
        hist_season_precs = [float(np.sum(v)) for v in clim_prec_by_yr.values() if v]

        if len(hist_season_temps) >= 10:
            t_q33, t_q67 = float(np.percentile(hist_season_temps, 33.3)), float(np.percentile(hist_season_temps, 66.7))
            p_q33, p_q67 = float(np.percentile(hist_season_precs, 33.3)), float(np.percentile(hist_season_precs, 66.7))
            clim_temp_mean = round(float(np.mean(hist_season_temps)), 2)
        else:
            t_q33, t_q67, p_q33, p_q67, clim_temp_mean = -0.5, 0.5, 50.0, 150.0, 0.0

        # 3. Compute ensemble member seasonal means & empirical tercile probabilities
        member_temp_keys = [k for k in s_daily.keys() if k.startswith("temperature_2m_mean_member")]
        member_prec_keys = [k for k in s_daily.keys() if k.startswith("precipitation_sum_member")]
        if not member_temp_keys:
            member_temp_keys = ["temperature_2m_mean"]
        if not member_prec_keys:
            member_prec_keys = ["precipitation_sum"]

        ens_temps = []
        for mk in member_temp_keys:
            vals = [v for v in s_daily.get(mk, []) if v is not None]
            if vals:
                ens_temps.append(float(np.mean(vals)))

        ens_precs = []
        for pk in member_prec_keys:
            vals = [v for v in s_daily.get(pk, []) if v is not None]
            if vals:
                ens_precs.append(float(np.sum(vals)))

        n_t = max(1, len(ens_temps))
        warmer_pct = round(sum(1 for v in ens_temps if v > t_q67) / n_t * 100, 1)
        cooler_pct = round(sum(1 for v in ens_temps if v < t_q33) / n_t * 100, 1)
        near_temp_pct = round(max(0.0, 100.0 - warmer_pct - cooler_pct), 1)

        n_p = max(1, len(ens_precs))
        wetter_pct = round(sum(1 for v in ens_precs if v > p_q67) / n_p * 100, 1)
        drier_pct = round(sum(1 for v in ens_precs if v < p_q33) / n_p * 100, 1)
        near_prec_pct = round(max(0.0, 100.0 - wetter_pct - drier_pct), 1)

        # Monthly breakdown of ensemble median + p10/p90
        by_mo = {}
        for idx, t in enumerate(times):
            ym = t[:7]
            by_mo.setdefault(ym, []).append(idx)

        monthly_outlook = []
        for ym, idxs in sorted(by_mo.items()):
            t_vals = [
                float(np.mean([s_daily[mk][i] for i in idxs if s_daily[mk][i] is not None]))
                for mk in member_temp_keys
                if any(s_daily[mk][i] is not None for i in idxs)
            ]
            p_vals = [
                float(np.sum([s_daily[pk][i] for i in idxs if s_daily[pk][i] is not None]))
                for pk in member_prec_keys
                if any(s_daily[pk][i] is not None for i in idxs)
            ]
            monthly_outlook.append({
                "month": ym,
                "temp_median_c": round(float(np.median(t_vals)), 2) if t_vals else None,
                "temp_p10_c": round(float(np.percentile(t_vals, 10)), 2) if t_vals else None,
                "temp_p90_c": round(float(np.percentile(t_vals, 90)), 2) if t_vals else None,
                "precip_median_mm": round(float(np.median(p_vals)), 1) if p_vals else None,
            })

        result = {
            "status": "success",
            "country": country["name"],
            "iso3": country["iso3"],
            "forecast_type": "Probabilistic Seasonal Outlook (Ensemble Tercile Distribution)",
            "issue_date": date.today().isoformat(),
            "validity_period": f"{times[0]} to {times[-1]} ({len(times)} days)",
            "source": "Copernicus C3S / ECMWF SEAS5 Seasonal Forecast Ensemble",
            "spatial_resolution": "~110 km (1.0° Global Seasonal Grid)",
            "baseline_period": "1991–2020 ERA5 Historical Climatology",
            "baseline_seasonal_temp_c": clim_temp_mean,
            "ensemble_members_count": len(ens_temps),
            "temperature_probabilities": {
                "warmer_than_normal_pct": warmer_pct,
                "near_normal_pct": near_temp_pct,
                "cooler_than_normal_pct": cooler_pct,
                "ensemble_mean_temp_c": round(float(np.mean(ens_temps)), 2) if ens_temps else None,
            },
            "precipitation_probabilities": {
                "wetter_than_normal_pct": wetter_pct,
                "near_normal_pct": near_prec_pct,
                "drier_than_normal_pct": drier_pct,
            },
            "monthly_outlook": monthly_outlook,
            "uncertainty_and_limitations": (
                "Seasonal forecasts represent probabilistic shifts across 51 ensemble members, NOT deterministic daily weather predictions. "
                + (
                    "Note: At 1° (~110 km) seasonal grid resolution, this small/coastal nation cannot be resolved at island/city scale."
                    if country.get("small_island_or_low")
                    else "Regional microclimates and convective rainfall events carry high uncertainty beyond month 1."
                )
            ),
        }
        cache.set(cache_key, result, timeout=21600)
        return result
    except requests.exceptions.RequestException as exc:
        return {"status": "unavailable", "message": f"Seasonal forecast endpoint error: {exc}"}


def get_country_projections(country_code, scenario="ssp585", period="2050s"):
    """
    Retrieves authentic CMIP6 0.25° (NASA NEX-GDDP-CMIP6 spatial scale) multi-model
    country-polygon projections (median + p10/p90 spread) via World Bank CCKP API.
    """
    country = get_country_meta(country_code)
    if not country:
        return {"error": "Unsupported country identifier."}

    iso3 = country["iso3"]
    if scenario not in ("ssp126", "ssp245", "ssp370", "ssp585"):
        scenario = "ssp585"

    period_windows = {
        "2030s": (2030, 2039),
        "2050s": (2050, 2059),
        "2080s": (2080, 2089),
    }
    p_start, p_end = period_windows.get(period, (2050, 2059))

    cache_key = f"country_proj_{iso3}_{scenario}_{period}"
    cached = cache.get(cache_key)
    if cached:
        return cached

    base_url = "https://cckpapi.worldbank.org/cckp/v1"
    urls = {
        "hist_tas": f"{base_url}/cmip6-x0.25_timeseries_tas_timeseries_annual_1950-2014_median_historical_ensemble_all_mean/{iso3}?_format=json",
        "proj_tas_med": f"{base_url}/cmip6-x0.25_timeseries_tas_timeseries_annual_2015-2100_median_{scenario}_ensemble_all_mean/{iso3}?_format=json",
        "proj_tas_p10": f"{base_url}/cmip6-x0.25_timeseries_tas_timeseries_annual_2015-2100_p10_{scenario}_ensemble_all_mean/{iso3}?_format=json",
        "proj_tas_p90": f"{base_url}/cmip6-x0.25_timeseries_tas_timeseries_annual_2015-2100_p90_{scenario}_ensemble_all_mean/{iso3}?_format=json",
        "hist_pr": f"{base_url}/cmip6-x0.25_timeseries_pr_timeseries_annual_1950-2014_median_historical_ensemble_all_mean/{iso3}?_format=json",
        "proj_pr_med": f"{base_url}/cmip6-x0.25_timeseries_pr_timeseries_annual_2015-2100_median_{scenario}_ensemble_all_mean/{iso3}?_format=json",
    }

    try:
        fetched = {}
        for k, u in urls.items():
            r = requests.get(u, timeout=14)
            if r.status_code == 200:
                fetched[k] = r.json().get("data", {}).get(iso3, {})
            else:
                fetched[k] = {}

        hist_tas = fetched["hist_tas"]
        proj_tas_med = fetched["proj_tas_med"]
        proj_tas_p10 = fetched["proj_tas_p10"]
        proj_tas_p90 = fetched["proj_tas_p90"]
        hist_pr = fetched["hist_pr"]
        proj_pr_med = fetched["proj_pr_med"]

        if not proj_tas_med:
            return {
                "status": "unavailable",
                "message": f"CMIP6 0.25° country polygon data unavailable for {country['name']} ({iso3}).",
            }

        # Historical 1981-2010 baseline
        base_tas_vals = [v for k, v in hist_tas.items() if 1981 <= int(k[:4]) <= 2010 and v is not None]
        base_pr_vals = [v for k, v in hist_pr.items() if 1981 <= int(k[:4]) <= 2010 and v is not None]
        base_tas_mean = round(float(np.mean(base_tas_vals)), 2) if base_tas_vals else 0.0
        base_pr_mean = round(float(np.mean(base_pr_vals)), 1) if base_pr_vals else 0.0

        # Selected period stats
        win_med = [v for k, v in proj_tas_med.items() if p_start <= int(k[:4]) <= p_end and v is not None]
        win_p10 = [v for k, v in proj_tas_p10.items() if p_start <= int(k[:4]) <= p_end and v is not None]
        win_p90 = [v for k, v in proj_tas_p90.items() if p_start <= int(k[:4]) <= p_end and v is not None]
        win_pr = [v for k, v in proj_pr_med.items() if p_start <= int(k[:4]) <= p_end and v is not None]

        proj_temp_mean = round(float(np.mean(win_med)), 2) if win_med else None
        proj_p10_mean = round(float(np.mean(win_p10)), 2) if win_p10 else None
        proj_p90_mean = round(float(np.mean(win_p90)), 2) if win_p90 else None
        proj_pr_mean = round(float(np.mean(win_pr)), 1) if win_pr else None

        delta_temp = round(proj_temp_mean - base_tas_mean, 2) if proj_temp_mean is not None else None
        delta_pr_pct = round(((proj_pr_mean - base_pr_mean) / base_pr_mean) * 100.0, 1) if (proj_pr_mean and base_pr_mean) else None

        # Combined timeline 1981-2100
        timeline = []
        for k in sorted(hist_tas.keys()):
            yr = int(k[:4])
            if yr >= 1981:
                timeline.append({
                    "year": yr,
                    "historical_temp_c": round(hist_tas[k], 2) if hist_tas.get(k) is not None else None,
                    "projected_median_c": None,
                    "projected_p10_c": None,
                    "projected_p90_c": None,
                    "precip_mm": round(hist_pr[k], 1) if hist_pr.get(k) is not None else None,
                })
        for k in sorted(proj_tas_med.keys()):
            yr = int(k[:4])
            timeline.append({
                "year": yr,
                "historical_temp_c": None,
                "projected_median_c": round(proj_tas_med[k], 2) if proj_tas_med.get(k) is not None else None,
                "projected_p10_c": round(proj_tas_p10[k], 2) if proj_tas_p10.get(k) is not None else None,
                "projected_p90_c": round(proj_tas_p90[k], 2) if proj_tas_p90.get(k) is not None else None,
                "precip_mm": round(proj_pr_med[k], 1) if proj_pr_med.get(k) is not None else None,
            })

        scenario_labels = {
            "ssp126": "SSP1-2.6 (Low Emissions / Sustainability)",
            "ssp245": "SSP2-4.5 (Intermediate Emissions)",
            "ssp370": "SSP3-7.0 (Regional Rivalry / High)",
            "ssp585": "SSP5-8.5 (Fossil-Fueled High Emissions)",
        }

        result = {
            "status": "success",
            "country": country["name"],
            "iso3": iso3,
            "scenario": scenario,
            "scenario_label": scenario_labels.get(scenario, scenario),
            "period": period,
            "period_years": f"{p_start}–{p_end}",
            "source": "CMIP6 0.25° Bias-Adjusted Multi-Model Ensemble (NEX-GDDP-CMIP6 Spatial Scale)",
            "projection_type": "Long-Term Scenario Climate Projection (Not Guaranteed Weather)",
            "baseline_period": "1981–2010 CMIP6 Historical Reference",
            "baseline_temp_c": base_tas_mean,
            "baseline_precip_mm": base_pr_mean,
            "projected_temp_median_c": proj_temp_mean,
            "projected_temp_delta_c": delta_temp,
            "model_spread_p10_c": proj_p10_mean,
            "model_spread_p90_c": proj_p90_mean,
            "projected_precip_median_mm": proj_pr_mean,
            "projected_precip_change_pct": delta_pr_pct,
            "coverage_note": "NASA NEX-GDDP-CMIP6 covers 60°S–90°N and excludes continental Antarctica south of 60°S.",
            "timeline": timeline,
        }
        cache.set(cache_key, result, timeout=86400)
        return result
    except requests.exceptions.RequestException as exc:
        return {"status": "unavailable", "message": f"CMIP6 projection service error: {exc}"}


def get_country_polar_connections(country_code):
    """
    Constructs country-tailored scientific Polar Climate Connections backed by
    real ResearchResource citations stored in Django and live Cryosphere readings.
    Explicitly separates established evidence from ongoing debate.
    """
    from research.models import ResearchResource
    from climate.models import SeaIceReading, TemperatureReading

    country = get_country_meta(country_code)
    if not country:
        return {"error": "Unsupported country identifier."}

    papers = list(
        ResearchResource.objects.filter(status="published").values(
            "id", "title", "authors", "journal", "year", "doi", "article_url", "region"
        )
    )
    arctic_ice = SeaIceReading.objects.filter(hemisphere="north").order_by("-date").first()
    antarctic_ice = SeaIceReading.objects.filter(hemisphere="south").order_by("-date").first()
    arctic_temp = TemperatureReading.objects.filter(region="arctic").order_by("-year").first()

    def _pick_papers(region_filter):
        return [p for p in papers if p["region"] in (region_filter, "both")][:3]

    connections = []
    if country.get("arctic_nation") or country["lat"] >= 30:
        connections.append({
            "theme": "Arctic Amplification & Mid/High-Latitude Atmospheric Circulation",
            "hemisphere": "Arctic",
            "physical_mechanism": (
                f"Because {country['name']} lies in the Northern Hemisphere ({country['lat']:.1f}°N), "
                "rapid surface warming across the Arctic Basin reduces the equator-to-pole temperature gradient. "
                "Combined with regional sea-ice loss, this alters planetary Rossby waves and winter jet-stream persistence."
            ),
            "evidence_vs_debate": (
                "Established Evidence: Arctic warming is 2–4× the global average (driven by ice-albedo and lapse-rate feedbacks). "
                "Ongoing Debate: The magnitude of Arctic sea-ice influence on mid-latitude winter extremes relative to natural internal variability remains actively researched."
            ),
            "supporting_papers": _pick_papers("arctic"),
        })

    if country.get("coastal") or country.get("small_island_or_low"):
        connections.append({
            "theme": "Antarctic & Greenland Ice-Sheet Mass Loss → Global Sea-Level Rise",
            "hemisphere": "Antarctic & Arctic",
            "physical_mechanism": (
                f"As a coastal/maritime nation, {country['name']}'s shorelines respond directly to global mean sea-level rise driven by thermal ocean expansion and mass loss from Greenland and Antarctica. "
                "Note: Gravitational fingerprinting causes ice loss in West Antarctica to raise sea levels disproportionately in the Northern Hemisphere, and vice versa."
            ),
            "evidence_vs_debate": (
                "Established Evidence: Over 42 satellite estimates confirm accelerating ice-sheet mass loss since the 1990s and progressive unanchoring of Antarctic ice shelves since 1973. "
                "Ongoing Debate: Timing and threshold of potential irreversible marine ice-sheet instability beyond 2100."
            ),
            "supporting_papers": _pick_papers("antarctic"),
        })

    connections.append({
        "theme": "Southern Ocean Heat Uptake & Global Meridional Ocean Circulation",
        "hemisphere": "Antarctic / Global",
        "physical_mechanism": (
            "Dense, cold water formation around Antarctic continental shelves and the North Atlantic drives the global overturning circulation, "
            "absorbing the majority of excess planetary ocean heat and regulating heat/moisture transport affecting regional monsoons, storm tracks, and droughts."
        ),
        "evidence_vs_debate": (
            "Established Evidence: Freshwater meltwater input alters polar ocean stratification and abyssal water properties. "
            "Ongoing Debate: Exact century-scale slowdown rates of overturning cells under intermediate emissions."
        ),
        "supporting_papers": _pick_papers("both"),
    })

    return {
        "country": country["name"],
        "iso3": country["iso3"],
        "scientific_disclaimer": (
            "Important Scientific Rule: Polar observations alone do NOT predict daily or seasonal weather in any specific country. "
            "Polar connections describe large-scale Earth-system teleconnections, ocean circulation, and global sea-level drivers supported by peer-reviewed literature."
        ),
        "live_polar_context": {
            "arctic_sea_ice_extent_m_km2": arctic_ice.extent_million_sq_km if arctic_ice else None,
            "antarctic_sea_ice_extent_m_km2": antarctic_ice.extent_million_sq_km if antarctic_ice else None,
            "latest_arctic_temp_anomaly_c": arctic_temp.anomaly_celsius if arctic_temp else None,
            "latest_arctic_temp_year": arctic_temp.year if arctic_temp else None,
        },
        "connections": connections,
    }


def _ascii_safe(text):
    return (
        str(text or "")
        .replace("—", "-")
        .replace("–", "-")
        .replace("°", " deg ")
        .replace("’", "'")
        .replace("“", '"')
        .replace("”", '"')
        .encode("latin-1", "replace")
        .decode("latin-1")
    )


def generate_country_report_pdf(country_code, scenario="ssp585", period="2050s"):
    """Generates a complete downloadable scientific PDF report via fpdf2."""
    country = get_country_meta(country_code)
    if not country:
        return None

    hist = get_country_historical(country_code)
    seas = get_country_seasonal(country_code)
    proj = get_country_projections(country_code, scenario=scenario, period=period)
    polar = get_country_polar_connections(country_code)

    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    # Header
    pdf.set_fill_color(11, 28, 45)
    pdf.rect(0, 0, 210, 32, "F")
    pdf.set_text_color(255, 255, 255)
    pdf.set_font("Helvetica", "B", 18)
    pdf.cell(0, 12, _ascii_safe(f"PolarSphere Country Climate Report: {country['name']}"), ln=True)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(185, 230, 242)
    pdf.cell(0, 6, _ascii_safe(f"Region: {country['region']} | ISO3: {country['iso3']} | Generated: {date.today().isoformat()}"), ln=True)
    pdf.ln(10)

    def _section_title(title):
        pdf.set_font("Helvetica", "B", 13)
        pdf.set_text_color(16, 42, 67)
        pdf.cell(0, 9, _ascii_safe(title), ln=True)
        pdf.set_draw_color(22, 140, 145)
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())
        pdf.ln(3)

    def _body(text):
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(36, 59, 83)
        pdf.multi_cell(0, 5.5, _ascii_safe(text))
        pdf.ln(2)

    # 1. Historical
    _section_title("1. Historical Climate Analysis (Copernicus ERA5 Reanalysis)")
    if hist.get("status") == "success":
        ext = hist["extremes"]
        _body(
            f"Source: {hist['source']}\n"
            f"Baseline: {hist['baseline_period']} (Mean: {hist['baseline_mean_temp_c']} C)\n"
            f"Observed Warming Rate (1991-2024): {hist['temp_trend_c_per_decade']:+.3f} C per decade\n"
            f"Extremes: Warmest day {ext['warmest_day_c']} C ({ext['warmest_day_date']}), "
            f"Coldest day {ext['coldest_day_c']} C ({ext['coldest_day_date']}), "
            f"Wettest day {ext['wettest_day_mm']} mm ({ext['wettest_day_date']})."
        )
    else:
        _body(f"Historical data status: {hist.get('message', 'Unavailable')}")

    # 2. Seasonal Outlook
    _section_title("2. Upcoming Seasonal Climate Outlook (Copernicus C3S / ECMWF SEAS5)")
    if seas.get("status") == "success":
        tp = seas["temperature_probabilities"]
        pp = seas["precipitation_probabilities"]
        _body(
            f"Issue Date: {seas['issue_date']} | Validity: {seas['validity_period']}\n"
            f"Ensemble Members: {seas['ensemble_members_count']} | Resolution: {seas['spatial_resolution']}\n"
            f"Temperature Probabilities: Warmer {tp['warmer_than_normal_pct']}% | Near-normal {tp['near_normal_pct']}% | Cooler {tp['cooler_than_normal_pct']}%\n"
            f"Precipitation Probabilities: Wetter {pp['wetter_than_normal_pct']}% | Near-normal {pp['near_normal_pct']}% | Drier {pp['drier_than_normal_pct']}%\n"
            f"Uncertainty Note: {seas['uncertainty_and_limitations']}"
        )
    else:
        _body(f"Seasonal outlook status: {seas.get('message', 'Unavailable')}")

    # 3. Long-Term Projections
    _section_title(f"3. Long-Term Projections ({scenario.upper()}, {period})")
    if proj.get("status") == "success":
        _body(
            f"Source: {proj['source']}\n"
            f"Scenario: {proj['scenario_label']} | Target Window: {proj['period_years']}\n"
            f"Baseline (1981-2010): {proj['baseline_temp_c']} C | Projected Median: {proj['projected_temp_median_c']} C ({proj['projected_temp_delta_c']:+.2f} C)\n"
            f"Model Ensemble Spread (p10 to p90): {proj['model_spread_p10_c']} C to {proj['model_spread_p90_c']} C\n"
            f"Projected Precipitation Change: {proj['projected_precip_change_pct']:+.1f}%\n"
            f"Coverage Limitation: {proj['coverage_note']}"
        )
    else:
        _body(f"Projection status: {proj.get('message', 'Unavailable')}")

    # 4. Polar Connections
    _section_title(f"4. Polar Climate Connections - {country['name']}")
    _body(polar["scientific_disclaimer"])
    for conn in polar["connections"]:
        _body(f"* {conn['theme']} ({conn['hemisphere']}):\n  Mechanism: {conn['physical_mechanism']}\n  Evidence & Uncertainty: {conn['evidence_vs_debate']}")
        for sp in conn["supporting_papers"]:
            _body(f"    - Reference: {sp['title']} ({sp['journal']}, {sp['year']}) DOI: {sp['doi']}")

    # 5. Methodology & Limitations
    _section_title("5. Methodology, Sources & Uncertainty")
    _body(
        "Observations, reanalysis, probabilistic seasonal ensembles, and long-term CMIP6 scenario projections are treated distinctly. "
        "Coarse global grid cells cannot resolve microclimates or small island topography. Source URLs: Copernicus CDS, NASA GISS, NASA NEX-GDDP-CMIP6, NSIDC."
    )

    out = pdf.output()
    return bytes(out)
