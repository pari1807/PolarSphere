# External Climate API Clients

> 23 nodes

## Key Concepts

- **os** (17 connections)
- **services/__init__.py** (8 connections) — `backend/climate/services/__init__.py`
- **django_core_cache** (8 connections)
- **copernicus_service.py** (7 connections) — `backend/climate/services/copernicus_service.py`
- **nasa_service.py** (7 connections) — `backend/climate/services/nasa_service.py`
- **check_cds_service_status()** (5 connections) — `backend/climate/services/copernicus_service.py`
- **search_polar_granules()** (5 connections) — `backend/climate/services/nasa_service.py`
- **nsidc_service.py** (5 connections) — `backend/climate/services/nsidc_service.py`
- **get_nasa_headers()** (3 connections) — `backend/climate/services/nasa_service.py`
- **get_nsidc_summary()** (3 connections) — `backend/climate/services/nsidc_service.py`
- **asgi.py** (3 connections) — `backend/polarsphere/asgi.py`
- **wsgi.py** (3 connections) — `backend/polarsphere/wsgi.py`
- **get_cds_auth()** (2 connections) — `backend/climate/services/copernicus_service.py`
- **Copernicus Climate Data Store (CDS) Service Interacts with ECMWF / Copernicus…** (1 connections) — `backend/climate/services/copernicus_service.py`
- **Verify Copernicus CDS API reachability and authentication readiness.** (1 connections) — `backend/climate/services/copernicus_service.py`
- **NASA Earthdata API Service Interacts with NASA Common Metadata Repository (CMR)…** (1 connections) — `backend/climate/services/nasa_service.py`
- **Query NASA CMR for polar cryosphere satellite collections/granules. Results are…** (1 connections) — `backend/climate/services/nasa_service.py`
- **National Snow and Ice Data Center (NSIDC) Service Fetches official daily and…** (1 connections) — `backend/climate/services/nsidc_service.py`
- **Returns latest NSIDC validated Cryospheric indices.** (1 connections) — `backend/climate/services/nsidc_service.py`
- **ASGI config for polarsphere project. It exposes the ASGI callable as a module-…** (1 connections) — `backend/polarsphere/asgi.py`
- **WSGI config for polarsphere project. It exposes the WSGI callable as a module-…** (1 connections) — `backend/polarsphere/wsgi.py`
- **django_core_asgi** (1 connections)
- **django_core_wsgi** (1 connections)

## Relationships

- [Country Climate Outlook Engine](Country_Climate_Outlook_Engine.md) (6 shared connections)
- [Climate Admin & Telemetry](Climate_Admin_&_Telemetry.md) (4 shared connections)
- [Core Landing & Media Serving](Core_Landing_&_Media_Serving.md) (2 shared connections)
- [Climate Data Lab API](Climate_Data_Lab_API.md) (2 shared connections)
- [Build & CLI Entrypoints](Build_&_CLI_Entrypoints.md) (2 shared connections)
- [Cache Invalidation Signals](Cache_Invalidation_Signals.md) (1 shared connections)
- [Data Lab Scientific Parser](Data_Lab_Scientific_Parser.md) (1 shared connections)
- [Admin Control Center API](Admin_Control_Center_API.md) (1 shared connections)
- [Core News & Subscriber Models](Core_News_&_Subscriber_Models.md) (1 shared connections)
- [Dataset & Resource Catalogs](Dataset_&_Resource_Catalogs.md) (1 shared connections)
- [Community Discussion Models](Community_Discussion_Models.md) (1 shared connections)

## Source Files

- `backend/climate/services/__init__.py`
- `backend/climate/services/copernicus_service.py`
- `backend/climate/services/nasa_service.py`
- `backend/climate/services/nsidc_service.py`
- `backend/polarsphere/asgi.py`
- `backend/polarsphere/wsgi.py`

## Audit Trail

- EXTRACTED: 54 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*