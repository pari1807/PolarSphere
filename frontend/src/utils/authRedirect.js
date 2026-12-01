const AUTH_EXCLUDED_PATHS = new Set(['/login', '/register', '/admin/login']);

/**
 * Validates intended post-authentication redirect paths to prevent open-redirect
 * vulnerabilities, redirect loops, and unauthorized admin escalation.
 */
export function sanitizeRedirectPath(candidate, user = null) {
  const defaultDest =
    user && (user.is_staff || user.is_superuser) ? '/admin/dashboard' : '/dashboard';

  if (typeof candidate !== 'string') return defaultDest;
  const trimmed = candidate.trim();

  // Require an internal relative single-slash route without protocol or backslash
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    trimmed.includes('://') ||
    trimmed.includes('\n') ||
    trimmed.includes('\r')
  ) {
    return defaultDest;
  }

  const pathnameOnly = trimmed.split('?')[0].split('#')[0];
  if (AUTH_EXCLUDED_PATHS.has(pathnameOnly)) {
    return defaultDest;
  }

  if (pathnameOnly.startsWith('/admin') && !(user && (user.is_staff || user.is_superuser))) {
    return '/dashboard';
  }

  return trimmed;
}
