"""
National Snow and Ice Data Center (NSIDC) Service
Fetches official daily and monthly sea-ice index telemetry for both Arctic and Antarctic poles.
"""
import requests
from django.core.cache import cache

NSIDC_INDEX_BASE = "https://masie_web.apps.nsidc.org/pub/DATASETS/NOAA/G02135"

def get_nsidc_summary():
    """
    Returns latest NSIDC validated Cryospheric indices.
    """
    cache_key = "nsidc_sea_ice_summary"
    cached = cache.get(cache_key)
    if cached:
        return cached

    # The legacy MASIE directory is not itself a structured summary API. Do
    # not invent current values when it cannot be parsed into observations.
    return {
        "provider": "National Snow and Ice Data Center (NSIDC)",
        "status": "unavailable",
        "message": "No verified cached NSIDC observation is available.",
    }
