# Build & CLI Entrypoints

> 15 nodes

## Key Concepts

- **settings.py** (9 connections) — `backend/polarsphere/settings.py`
- **manage.py** (5 connections) — `backend/manage.py`
- **sys** (3 connections)
- **main()** (2 connections) — `backend/manage.py`
- **build.sh script** (2 connections) — `backend/build.sh`
- **_normalize_host()** (1 connections) — `backend/polarsphere/settings.py`
- **_normalize_origin()** (1 connections) — `backend/polarsphere/settings.py`
- **build.sh** (1 connections) — `backend/build.sh`
- **Django's command-line utility for administrative tasks.** (1 connections) — `backend/manage.py`
- **Run administrative tasks.** (1 connections) — `backend/manage.py`
- **dj_database_url** (1 connections)
- **django_core_exceptions** (1 connections)
- **dotenv** (1 connections)
- **pathlib** (1 connections)
- **urllib_parse** (1 connections)

## Relationships

- [External Climate API Clients](External_Climate_API_Clients.md) (2 shared connections)
- [Community Discussion Models](Community_Discussion_Models.md) (1 shared connections)

## Source Files

- `backend/build.sh`
- `backend/manage.py`
- `backend/polarsphere/settings.py`

## Audit Trail

- EXTRACTED: 16 (94%)
- INFERRED: 1 (6%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*