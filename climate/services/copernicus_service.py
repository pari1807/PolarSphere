"""
Copernicus Climate Data Store (CDS) Service
Interacts with ECMWF / Copernicus CDS API using the configured COPERNICUS_CDS_KEY.
"""
import os
import requests
from django.core.cache import cache

CDS_API_URL = "https://cds.climate.copernicus.eu/api/v2"

def get_cds_auth():
    key = os.getenv("COPERNICUS_CDS_KEY")
    if not key:
        return None
    # Copernicus CDS uses UID:API_KEY or Bearer/Basic
    return key

def check_cds_service_status():
    """
    Verify Copernicus CDS API reachability and authentication readiness.
    """
    cache_key = "cds_service_status"
    cached = cache.get(cache_key)
    if cached:
        return cached

    key = os.getenv("COPERNICUS_CDS_KEY")
    if not key:
        return {"status": "unconfigured", "message": "COPERNICUS_CDS_KEY not present"}

    # CDS v2 status / resources endpoint
    try:
        headers = {
            "PRIVATE-TOKEN": key,
            "User-Agent": "PolarSphere-ClimatePlatform/1.0"
        }
        res = requests.get(f"{CDS_API_URL}/status", headers=headers, timeout=10)
        status_info = {
            "status": "online" if res.status_code in [200, 401, 403] else "offline",
            "code": res.status_code,
            "key_configured": bool(key)
        }
        cache.set(cache_key, status_info, timeout=1800)
        return status_info
    except requests.exceptions.RequestException as e:
        return {"status": "exception", "error": str(e), "key_configured": bool(key)}
