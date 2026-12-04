import base64
import hashlib
import hmac
import json
import time

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from rest_framework.authentication import BaseAuthentication

_SIGNER_SALT = 'polarsphere-auth-token'


def _b64url_encode(raw_bytes):
    return base64.urlsafe_b64encode(raw_bytes).rstrip(b'=').decode('ascii')


def _b64url_decode(raw_str):
    padding = '=' * (-len(raw_str) % 4)
    return base64.urlsafe_b64decode(raw_str + padding)


def _jwt_secret():
    return settings.SECRET_KEY.encode('utf-8')


def issue_auth_token(user):
    """Issues a standard HS256 JWT bound to the authenticated user and SESSION_COOKIE_AGE."""
    now = int(time.time())
    ttl = int(getattr(settings, 'SESSION_COOKIE_AGE', 1209600))
    header = {'alg': 'HS256', 'typ': 'JWT'}
    payload = {
        'sub': str(user.pk),
        'id': user.pk,
        'username': user.username,
        'email': user.email,
        'role': getattr(user, 'role', 'public'),
        'role_display': user.get_role_display() if hasattr(user, 'get_role_display') else 'Member',
        'is_staff': bool(user.is_staff),
        'is_superuser': bool(user.is_superuser),
        'iat': now,
        'exp': now + ttl,
    }
    signing_input = f"{_b64url_encode(json.dumps(header, separators=(',', ':')).encode('utf-8'))}.{_b64url_encode(json.dumps(payload, separators=(',', ':')).encode('utf-8'))}"
    signature = hmac.new(_jwt_secret(), signing_input.encode('ascii'), hashlib.sha256).digest()
    return f"{signing_input}.{_b64url_encode(signature)}"


def verify_jwt_claims(raw_token):
    """Verifies HS256 JWT signature and expiration; returns claims dict or None."""
    if not raw_token or raw_token.count('.') != 2:
        return None
    try:
        header_b64, payload_b64, sig_b64 = raw_token.split('.')
        signing_input = f"{header_b64}.{payload_b64}"
        expected_sig = hmac.new(_jwt_secret(), signing_input.encode('ascii'), hashlib.sha256).digest()
        provided_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, provided_sig):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
        if int(payload.get('exp', 0)) < int(time.time()):
            return None
        return payload
    except (ValueError, TypeError, json.JSONDecodeError):
        return None


def verify_auth_token(raw_token):
    """Validates an HS256 JWT (or legacy TimestampSigner token) and returns the active user or None."""
    if not raw_token:
        return None
    User = get_user_model()

    claims = verify_jwt_claims(raw_token)
    if claims and claims.get('sub'):
        try:
            return User.objects.filter(pk=int(claims['sub']), is_active=True).first()
        except (ValueError, TypeError):
            return None

    # Fallback for previously issued TimestampSigner tokens
    signer = TimestampSigner(salt=_SIGNER_SALT)
    try:
        user_id = signer.unsign(raw_token, max_age=getattr(settings, 'SESSION_COOKIE_AGE', 1209600))
        return User.objects.filter(pk=int(user_id), is_active=True).first()
    except (BadSignature, SignatureExpired, ValueError, TypeError):
        return None


class SignedSessionTokenAuthentication(BaseAuthentication):
    """
    Authenticates Bearer HS256 JWT tokens ahead of Django SessionAuthentication so requests
    work instantly across separate origins (Vercel <-> Render) without third-party cookies.
    """
    keyword = 'Bearer'

    def authenticate(self, request):
        auth_header = request.META.get('HTTP_AUTHORIZATION', '').strip()
        if not auth_header:
            return None
        parts = auth_header.split(None, 1)
        if len(parts) != 2 or parts[0].lower() != self.keyword.lower():
            return None
        user = verify_auth_token(parts[1].strip())
        if not user:
            return None
        return (user, parts[1].strip())
