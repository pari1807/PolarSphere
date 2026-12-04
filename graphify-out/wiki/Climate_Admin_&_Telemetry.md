# Climate Admin & Telemetry

> 57 nodes

## Key Concepts

- **climate/api_views.py** (23 connections) — `backend/climate/api_views.py`
- **SeaIceReading** (22 connections) — `backend/climate/models.py`
- **TemperatureReading** (22 connections) — `backend/climate/models.py`
- **DataSourceLog** (21 connections) — `backend/climate/models.py`
- **climate/models.py** (21 connections) — `backend/climate/models.py`
- **climate/serializers.py** (18 connections) — `backend/climate/serializers.py`
- **climate/admin.py** (14 connections) — `backend/climate/admin.py`
- **noaa_service.py** (12 connections) — `backend/climate/services/noaa_service.py`
- **SavedClimateAnalysis** (11 connections) — `backend/climate/models.py`
- **admin_system_health()** (9 connections) — `backend/core/admin_api_views.py`
- **climate/views.py** (9 connections) — `backend/climate/views.py`
- **sync_temperature_readings_to_db()** (8 connections) — `backend/climate/services/noaa_service.py`
- **fetch_nasa_gistemp_temperature_anomalies()** (7 connections) — `backend/climate/services/noaa_service.py`
- **api_climate_overview()** (6 connections) — `backend/climate/api_views.py`
- **api_climate_refresh()** (6 connections) — `backend/climate/api_views.py`
- **api_temperature()** (6 connections) — `backend/climate/api_views.py`
- **_build_climate_overview()** (6 connections) — `backend/climate/api_views.py`
- **register** (6 connections)
- **DataSourceLogSerializer** (5 connections) — `backend/climate/serializers.py`
- **SeaIceReadingSerializer** (5 connections) — `backend/climate/serializers.py`
- **TemperatureReadingSerializer** (5 connections) — `backend/climate/serializers.py`
- **api_data_sources()** (5 connections) — `backend/climate/api_views.py`
- **api_sea_ice()** (5 connections) — `backend/climate/api_views.py`
- **_ensure_temperature_readings()** (5 connections) — `backend/climate/api_views.py`
- **fetch_noaa_global_temperature_anomalies()** (5 connections) — `backend/climate/services/noaa_service.py`
- *... and 32 more nodes in this community*

## Relationships

- [Climate Data Lab API](Climate_Data_Lab_API.md) (11 shared connections)
- [Admin Control Center API](Admin_Control_Center_API.md) (9 shared connections)
- [Country Climate Outlook Engine](Country_Climate_Outlook_Engine.md) (8 shared connections)
- [Core Context & Integration Tests](Core_Context_&_Integration_Tests.md) (6 shared connections)
- [Core Landing & Media Serving](Core_Landing_&_Media_Serving.md) (5 shared connections)
- [Community Discussion Models](Community_Discussion_Models.md) (5 shared connections)
- [Dataset & Resource Catalogs](Dataset_&_Resource_Catalogs.md) (5 shared connections)
- [Cache Invalidation Signals](Cache_Invalidation_Signals.md) (4 shared connections)
- [Core News & Subscriber Models](Core_News_&_Subscriber_Models.md) (4 shared connections)
- [External Climate API Clients](External_Climate_API_Clients.md) (4 shared connections)
- [User Auth & Profile API](User_Auth_&_Profile_API.md) (4 shared connections)
- [Learning Academy Admin & Quizzes](Learning_Academy_Admin_&_Quizzes.md) (2 shared connections)

## Source Files

- `backend/climate/admin.py`
- `backend/climate/api_views.py`
- `backend/climate/models.py`
- `backend/climate/serializers.py`
- `backend/climate/services/noaa_service.py`
- `backend/climate/views.py`
- `backend/core/admin_api_views.py`

## Audit Trail

- EXTRACTED: 169 (86%)
- INFERRED: 28 (14%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*