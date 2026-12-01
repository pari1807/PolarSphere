"""
NASA Earthdata API Service
Interacts with NASA Common Metadata Repository (CMR) and Earthdata Login
using the configured NASA_EARTHDATA_TOKEN.
"""
import os
import requests
from django.core.cache import cache

NASA_CMR_ENDPOINT = "https://cmr.earthdata.nasa.gov/search"

def get_nasa_headers():
    token = os.getenv("NASA_EARTHDATA_TOKEN")
    headers = {
        "Accept": "application/json",
        "User-Agent": "PolarSphere-ClimatePlatform/1.0"
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers

def search_polar_granules(short_name="MOD10A1", limit=10):
    """
    Query NASA CMR for polar cryosphere satellite collections/granules.
    Results are cached for 1 hour to optimize performance and prevent rate limiting.
    """
    cache_key = f"nasa_granules_{short_name}_{limit}"
    cached_data = cache.get(cache_key)
    if cached_data:
        return cached_data

    url = f"{NASA_CMR_ENDPOINT}/granules.json"
    params = {
        "short_name": short_name,
        "page_size": limit,
        "sort_key": "-start_date"
    }

    try:
        response = requests.get(url, headers=get_nasa_headers(), params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            feed_entries = data.get("feed", {}).get("entry", [])
            cache.set(cache_key, feed_entries, timeout=3600)
            return {"status": "success", "count": len(feed_entries), "entries": feed_entries}
        else:
            return {"status": "error", "code": response.status_code, "message": response.text}
    except requests.exceptions.RequestException as e:
        return {"status": "exception", "error": str(e)}
