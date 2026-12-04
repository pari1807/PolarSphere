# Community Membership Serializer

> 8 nodes

## Key Concepts

- **Community** (20 connections) — `backend/community/models.py`
- **CommunitySerializer** (11 connections) — `backend/community/serializers.py`
- **Meta** (1 connections) — `backend/community/models.py`
- **Meta** (1 connections) — `backend/community/serializers.py`
- **.__str__()** (1 connections) — `backend/community/models.py`
- **.get_members_count()** (1 connections) — `backend/community/serializers.py`
- **.get_membership_status()** (1 connections) — `backend/community/serializers.py`
- **.get_pending_requests_count()** (1 connections) — `backend/community/serializers.py`

## Relationships

- [Admin Control Center API](Admin_Control_Center_API.md) (8 shared connections)
- [Community Engagement API](Community_Engagement_API.md) (5 shared connections)
- [Community Discussion Models](Community_Discussion_Models.md) (4 shared connections)
- [User Auth & Profile API](User_Auth_&_Profile_API.md) (2 shared connections)
- [Core Landing & Media Serving](Core_Landing_&_Media_Serving.md) (2 shared connections)
- [Community Admin Registrations](Community_Admin_Registrations.md) (1 shared connections)
- [Cache Invalidation Signals](Cache_Invalidation_Signals.md) (1 shared connections)

## Source Files

- `backend/community/models.py`
- `backend/community/serializers.py`

## Audit Trail

- EXTRACTED: 21 (70%)
- INFERRED: 9 (30%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*