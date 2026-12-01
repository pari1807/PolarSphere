from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from rest_framework.authentication import BaseAuthentication

_SIGNER_SALT = 'polarsphere-auth-token'


def issue_auth_token(user):
    """Creates a timestamped, HMAC-signed bearer token bound to user PK."""
    signer = TimestampSigner(salt=_SIGNER_SALT)
    return signer.sign(str(user.pk))


def verify_auth_token(raw_token):
    """Validates a signed bearer token against SESSION_COOKIE_AGE and returns the active user or None."""
    if not raw_token:
        return None
    signer = TimestampSigner(salt=_SIGNER_SALT)
    try:
        user_id = signer.unsign(raw_token, max_age=getattr(settings, 'SESSION_COOKIE_AGE', 1209600))
        User = get_user_model()
        return User.objects.filter(pk=int(user_id), is_active=True).first()
    except (BadSignature, SignatureExpired, ValueError, TypeError):
        return None


class SignedSessionTokenAuthentication(BaseAuthentication):
    """
    Supports cross-origin Bearer auth alongside Django SessionAuthentication so browsers
    that block third-party cookies across Vercel <-> Render retain sessions on page refresh.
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
