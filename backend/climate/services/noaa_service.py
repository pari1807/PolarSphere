"""
NOAA & NASA GISS Climate Temperature Anomaly Service
Queries surface temperature anomaly series from NASA GISS GISTEMP v4
(Global, Arctic 64N-90N, Antarctic 90S-64S) with NOAA NCEI support.
"""
import csv
import io
import requests
from django.core.cache import cache

NOAA_CLIMATE_INDEX_URL = "https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/global/time-series/globe/land_ocean/all/1/1850-2026.json"
NASA_GISTEMP_ZONAL_URL = "https://data.giss.nasa.gov/gistemp/tabledata_v4/ZonAnn.Ts+dSST.csv"


def fetch_nasa_gistemp_temperature_anomalies(years_back=45, force_refresh=False):
    """
    Fetches authentic annual surface temperature anomalies from NASA GISS GISTEMP v4
    for Global (Glob), Arctic (64N-90N), and Antarctic (90S-64S) zones.
    Baseline: 1951-1980 mean (°C).
    """
    cache_key = f"nasa_gistemp_zonal_{years_back}"
    if not force_refresh:
        cached = cache.get(cache_key)
        if cached:
            return cached

    try:
        res = requests.get(
            NASA_GISTEMP_ZONAL_URL,
            headers={"User-Agent": "PolarSphere-ClimatePlatform/1.0"},
            timeout=12,
        )
        if res.status_code != 200:
            return {"status": "error", "code": res.status_code, "message": "NASA GISTEMP returned an unsuccessful response."}

        reader = csv.DictReader(io.StringIO(res.text))
        rows = []
        for row in reader:
            try:
                year = int(row["Year"])
                glob = float(row["Glob"])
                arctic = float(row["64N-90N"])
                antarctic = float(row["90S-64S"])
                rows.append({
                    "year": year,
                    "global": glob,
                    "arctic": arctic,
                    "antarctic": antarctic,
                })
            except (KeyError, ValueError, TypeError):
                continue

        if years_back:
            rows = rows[-years_back:]

        result = {
            "status": "success",
            "source": "NASA GISS GISTEMP v4 (1951-1980 baseline)",
            "records": rows,
        }
        cache.set(cache_key, result, timeout=86400)
        return result
    except requests.exceptions.RequestException as e:
        return {"status": "unavailable", "message": f"NASA GISTEMP could not be reached: {e}"}


def sync_temperature_readings_to_db(years_back=45, force_refresh=False):
    """
    Populates or updates TemperatureReading records from NASA GISS GISTEMP v4
    using bulk DB operations (2 round-trips instead of N*3 sequential queries).
    """
    from django.db import transaction
    from climate.models import TemperatureReading, DataSourceLog

    data = fetch_nasa_gistemp_temperature_anomalies(years_back=years_back, force_refresh=force_refresh)
    if data.get("status") != "success":
        return 0

    source_label = "NASA GISS GISTEMP v4"
    existing_map = {
        (r.region, r.year): r
        for r in TemperatureReading.objects.filter(month=0)
    }

    to_create = []
    to_update = []
    total_count = 0

    for item in data["records"]:
        yr = item["year"]
        for region_key in ("global", "arctic", "antarctic"):
            val = item[region_key]
            total_count += 1
            obj = existing_map.get((region_key, yr))
            if obj is None:
                to_create.append(
                    TemperatureReading(
                        region=region_key,
                        year=yr,
                        month=0,
                        anomaly_celsius=val,
                        source=source_label,
                    )
                )
            elif obj.anomaly_celsius != val or obj.source != source_label:
                obj.anomaly_celsius = val
                obj.source = source_label
                to_update.append(obj)

    with transaction.atomic():
        if to_create:
            TemperatureReading.objects.bulk_create(to_create, batch_size=200)
        if to_update:
            TemperatureReading.objects.bulk_update(to_update, ['anomaly_celsius', 'source'], batch_size=200)

        DataSourceLog.objects.update_or_create(
            dataset_name="GISTEMP v4 Zonal Surface Temperature Anomalies",
            provider="NASA Goddard Institute for Space Studies (GISS)",
            defaults={
                "status": "Operational · Live NASA GISS Sync Active",
                "record_count": total_count,
            },
        )
    return total_count


def fetch_noaa_global_temperature_anomalies():
    """
    Fetches global temperature anomaly time series from NOAA Climate at a Glance,
    falling back to NASA GISTEMP v4 if NOAA NCEI returns 503/unavailable.
    """
    cache_key = "noaa_global_temp_anomalies"
    cached = cache.get(cache_key)
    if cached:
        return cached

    try:
        res = requests.get(
            NOAA_CLIMATE_INDEX_URL,
            headers={"User-Agent": "PolarSphere-ClimatePlatform/1.0"},
            timeout=10,
        )
        if res.status_code == 200:
            data = res.json()
            description = data.get("description", {})
            raw_data = data.get("data", {})
            anomalies = [
                {"year": int(k), "anomaly": float(v)}
                for k, v in sorted(raw_data.items(), key=lambda item: item[0])[-30:]
                if v not in (None, "-", "")
            ]
            result = {
                "source": "NOAA NCEI Climate at a Glance",
                "title": description.get("title", "Global Surface Temperature"),
                "readings": anomalies,
            }
            cache.set(cache_key, result, timeout=86400)
            return result
    except requests.exceptions.RequestException:
        pass

    # Fallback to live NASA GISTEMP v4
    gistemp = fetch_nasa_gistemp_temperature_anomalies(years_back=45)
    if gistemp.get("status") == "success":
        return {
            "source": gistemp["source"],
            "title": "Global Surface Temperature Anomalies (NASA GISTEMP v4)",
            "readings": [{"year": r["year"], "anomaly": r["global"]} for r in gistemp["records"]],
        }
    return {"status": "unavailable", "message": "Temperature data services could not be reached."}
