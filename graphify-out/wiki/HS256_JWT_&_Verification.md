# HS256 JWT & Verification

> 41 nodes

## Key Concepts

- **PolarSpherePortalTests** (20 connections) — `backend/core/tests.py`
- **authentication.py** (17 connections) — `backend/accounts/authentication.py`
- **issue_auth_token()** (11 connections) — `backend/accounts/authentication.py`
- **verify_jwt_claims()** (10 connections) — `backend/accounts/authentication.py`
- **verify_auth_token()** (6 connections) — `backend/accounts/authentication.py`
- **json** (5 connections)
- **SignedSessionTokenAuthentication** (4 connections) — `backend/accounts/authentication.py`
- **serve_protected_lab_media()** (4 connections) — `backend/core/views.py`
- **main()** (4 connections) — `backend/verify_migration_counts.py`
- **time** (4 connections)
- **_b64url_decode()** (3 connections) — `backend/accounts/authentication.py`
- **_b64url_encode()** (3 connections) — `backend/accounts/authentication.py`
- **_jwt_secret()** (3 connections) — `backend/accounts/authentication.py`
- **base64** (3 connections)
- **hmac** (3 connections)
- **.authenticate()** (2 connections) — `backend/accounts/authentication.py`
- **.test_bearer_token_persists_session_without_cookies()** (2 connections) — `backend/core/tests.py`
- **argparse** (2 connections)
- **.setUp()** (1 connections) — `backend/core/tests.py`
- **.test_api_register_authenticated_access_and_logout()** (1 connections) — `backend/core/tests.py`
- **.test_climate_dashboard_loads()** (1 connections) — `backend/core/tests.py`
- **.test_landing_page_loads()** (1 connections) — `backend/core/tests.py`
- **.test_observatory_map_loads()** (1 connections) — `backend/core/tests.py`
- **.test_paper_detail_loads()** (1 connections) — `backend/core/tests.py`
- **.test_private_lab_media_protected()** (1 connections) — `backend/core/tests.py`
- *... and 16 more nodes in this community*

## Relationships

- [User Auth & Profile API](User_Auth_&_Profile_API.md) (6 shared connections)
- [Core Context & Integration Tests](Core_Context_&_Integration_Tests.md) (4 shared connections)
- [Community Discussion Models](Community_Discussion_Models.md) (3 shared connections)
- [Core Landing & Media Serving](Core_Landing_&_Media_Serving.md) (2 shared connections)
- [Custom User Model & Admin](Custom_User_Model_&_Admin.md) (1 shared connections)
- [Polar Observatory Geoportal](Polar_Observatory_Geoportal.md) (1 shared connections)
- [Climate Data Lab API](Climate_Data_Lab_API.md) (1 shared connections)
- [Membership & Registration Records](Membership_&_Registration_Records.md) (1 shared connections)
- [Scientific Events API](Scientific_Events_API.md) (1 shared connections)
- [Admin Control Center API](Admin_Control_Center_API.md) (1 shared connections)

## Source Files

- `backend/accounts/authentication.py`
- `backend/core/tests.py`
- `backend/core/views.py`
- `backend/verify_migration_counts.py`

## Audit Trail

- EXTRACTED: 70 (93%)
- INFERRED: 5 (7%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*