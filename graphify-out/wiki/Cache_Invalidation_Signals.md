# Cache Invalidation Signals

> 6 nodes

## Key Concepts

- **signals.py** (19 connections) — `backend/core/signals.py`
- **invalidate_climate_overview_cache()** (2 connections) — `backend/core/signals.py`
- **invalidate_public_landing_cache()** (2 connections) — `backend/core/signals.py`
- **receiver** (2 connections)
- **django_db_models_signals** (1 connections)
- **django_dispatch** (1 connections)

## Relationships

- [Climate Admin & Telemetry](Climate_Admin_&_Telemetry.md) (4 shared connections)
- [Core Context & Integration Tests](Core_Context_&_Integration_Tests.md) (2 shared connections)
- [Core News & Subscriber Models](Core_News_&_Subscriber_Models.md) (2 shared connections)
- [Polar Observatory Geoportal](Polar_Observatory_Geoportal.md) (2 shared connections)
- [Community Membership Serializer](Community_Membership_Serializer.md) (1 shared connections)
- [Core Landing & Media Serving](Core_Landing_&_Media_Serving.md) (1 shared connections)
- [External Climate API Clients](External_Climate_API_Clients.md) (1 shared connections)
- [Community Discussion Models](Community_Discussion_Models.md) (1 shared connections)
- [Scientific Events API](Scientific_Events_API.md) (1 shared connections)

## Source Files

- `backend/core/signals.py`

## Audit Trail

- EXTRACTED: 21 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*