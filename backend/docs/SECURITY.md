# PolarSphere Security Plan

This plan covers the updated stack: a **Next.js (React)** frontend with GSAP animation, and a Django, Django REST Framework, MySQL backend with Django authentication, Google OAuth and Django media storage. Most backend protections are built into Django. The frontend section (4a) covers what changes with Next.js.

---

## 1. What we are protecting

| Asset | Why it matters |
|---|---|
| User accounts (email, password, institution, country) | Personal data |
| Uploaded files (PDFs, images, videos) | Could carry harmful content |
| Research content | Credibility of the repository |
| Admin portal | Full control of the site |
| API keys (NASA, Copernicus), secret key, database password | Misuse or data loss if leaked |
| Community content (posts, questions, votes) | Spam, abuse, vote manipulation |

---

## 2. Authentication

### Passwords
- Use Django's built-in password hashing (default PBKDF2). Never store plain-text passwords.
- Turn on Django's password validators: minimum length 8, not too common, not all numeric, not too similar to the email.
- Forgot-password uses Django's reset links, which expire and are single-use.

### Login
- Email login and Google OAuth login only.
- Use Django's session cookies with these settings:
  - `SESSION_COOKIE_HTTPONLY = True`
  - `SESSION_COOKIE_SECURE = True` (HTTPS only)
  - `SESSION_COOKIE_SAMESITE = "Lax"`
- "Remember me" sets a longer session; otherwise the session ends when the browser closes.
- Log out ends the session on the server.

### Google OAuth
- Keep the client ID and secret in environment variables, never in the code.
- Register only the exact redirect URIs used by the site.
- Accept Google accounts only with a verified email.

### Brute-force protection
- Add a simple limit on failed logins per account and IP (a small custom check using the database or Django's cache).
- Show the same message for wrong email and wrong password so accounts cannot be guessed.

---

## 3. Authorization (who can do what)

| Role | Can do |
|---|---|
| Visitor (not logged in) | Browse public pages, read research summaries, view charts and map, watch public media |
| Registered user | Everything above, plus bookmark, register for events, post, comment, vote, ask questions, take quizzes |
| Moderator | Hide or delete posts and comments, review reports, answer or approve Ask a Scientist questions |
| Admin | Manage all content, users, events, research, media |

Rules:
- Use Django's `login_required` and permission checks on every view that changes data.
- Users can only edit or delete their **own** profile, bookmarks, posts and registrations. Always filter by `request.user` in the query.
- In Django REST Framework, set `IsAuthenticatedOrReadOnly` as the default permission, and stricter permissions on write endpoints.
- The admin site uses a hard-to-guess URL (not `/admin/`), staff accounts only, and a strong password for each.

---

## 4. Web attack protections (Django defaults to keep ON)

| Threat | Protection |
|---|---|
| Cross-site request forgery (CSRF) | Keep `CsrfViewMiddleware` enabled; add `{% csrf_token %}` to every POST form |
| Cross-site scripting (XSS) | Keep Django template auto-escaping on; never use `|safe` on user text; escape text inserted by JavaScript |
| SQL injection | Use the Django ORM only; no string-built SQL |
| Clickjacking | Keep `XFrameOptionsMiddleware` enabled |
| Content sniffing | `SECURE_CONTENT_TYPE_NOSNIFF = True` |
| Open redirects | Validate any `next` URL after login is on the same site |
| Mass assignment | Use explicit form and serializer `fields` lists, never `__all__` for user-editable data |

### Security headers
- `SECURE_SSL_REDIRECT = True` and `SECURE_HSTS_SECONDS` set once HTTPS works
- `CSRF_COOKIE_SECURE = True`
- `SECURE_REFERRER_POLICY = "same-origin"`
- A Content Security Policy that allows only the site itself and the sources actually used (map tile servers, image hosts, fonts). Bootstrap, Chart.js, Leaflet and GSAP are installed with npm, so they come from the site itself.

---

## 4a. Frontend security (Next.js and React)

| Topic | Practice |
|---|---|
| One origin | Next.js forwards `/api`, `/accounts` and `/media` to Django, so the browser talks to one site. Login cookies work normally and no broad CORS rules are needed. |
| Secrets | Never put keys in the frontend. Only variables starting with `NEXT_PUBLIC_` reach the browser, so they must hold nothing secret. NASA, Copernicus, Google and database secrets stay in Django. |
| XSS | React escapes text by default. Do not use `dangerouslySetInnerHTML` for user text. If admin-written HTML must be shown, clean it first. |
| Login state | Keep the session in Django's HttpOnly cookie. Do not store tokens or personal data in `localStorage`. |
| CSRF | Send Django's CSRF token on every POST, PUT and DELETE request. |
| Route protection | Pages like the dashboard check `/api/me/` and redirect to login. The real protection is always the Django permission check on the API, not the page. |
| Redirects | Only allow `next` redirect targets that are paths on the same site. |
| Headers | Set security headers in `next.config.js`: Content Security Policy, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`. |
| Packages | Install only well-known packages, commit the lock file, and run `npm audit` regularly. Keep Next.js, React and GSAP updated. |
| External scripts | Load map tiles and fonts only from sources listed in the Content Security Policy. |
| Animation and accessibility | GSAP animations must respect "reduce motion" and must not hide content from keyboard or screen-reader users. |

---

## 5. File upload security

Uploads are PDFs, images, videos and educational resources.

- **Who uploads:** only admins and approved staff upload research and media. Regular users upload nothing, or only a profile picture.
- **Allowed types:** check both the file extension and the real content type. Examples: PDF, JPG, PNG, WEBP, MP4, PPTX.
- **Size limits:** set maximums (for example PDFs 25 MB, images 5 MB, videos by admin limit).
- **Rename files:** store uploads under random names so users cannot guess or overwrite paths.
- **Never execute uploads:** the web server must serve the media folder as static files only; no scripts run from it.
- **Images:** re-save profile pictures through Pillow to strip hidden data and reject broken images.
- **Downloads:** serve research PDFs through a Django view when access should be controlled, and count downloads there.

---

## 6. Secrets and configuration

- Keep these in environment variables (a `.env` file that is **not** committed to Git):
  - `SECRET_KEY`
  - Database name, user, password
  - Google OAuth client ID and secret
  - NASA EarthData token and Copernicus key
  - Email password
- `DEBUG = False` in production. Debug mode shows internal details to attackers.
- Set `ALLOWED_HOSTS` to the real domain names only.
- Add `.env`, `db.sqlite3`, and `media/` to `.gitignore`.
- If a key is ever pushed to Git by mistake, treat it as leaked and replace it.

---

## 7. Database (MySQL)

- Create a dedicated MySQL user for the site with only the permissions it needs (no root).
- Use a strong, unique password.
- MySQL accepts connections only from the application server, not from the public internet.
- Run daily backups and test restoring one.
- Keep the MySQL server and Django on current security updates.

---

## 8. External API security

| Practice | Detail |
|---|---|
| Calls from the server only | API keys never appear in JavaScript or HTML |
| Timeouts | Every request to NASA, NSIDC, NOAA or Copernicus has a timeout |
| Caching | Cache responses (Django cache) so the site stays fast and does not exceed API limits |
| Validate data | Check that returned values are numbers and dates before charting |
| Fail safely | If an API is down, show the last saved data with a "last updated" note instead of an error page |
| Own API (DRF) | Read-only for the public; writes need login; page sizes limited |

---

## 9. Community safety

- **Moderation:** a Report button on every post and comment; reports appear in the admin.
- **Spam control:** limit new posts per user per hour; require a verified email before posting.
- **Votes:** one vote per user per poll, enforced by a database unique constraint.
- **Ask a Scientist:** questions are reviewed before answers are shown publicly.
- **Content rules:** short community guidelines shown on a user's first post.
- **Display of user text:** always escaped; links in posts are not auto-run as HTML.

---

## 10. Privacy

- Collect only what is needed: name, email, institution, country, role, interests.
- Profile details are private by default; the user chooses what is public.
- Newsletter emails need a clear opt-in and an unsubscribe link.
- Provide a **delete my account** option that removes personal data.
- Publish a Privacy Policy and Cookie Notice linked in the footer.
- Do not put emails or personal data in URLs or log files.

---

## 11. Logging and monitoring

- Log failed logins, password resets, admin actions and permission errors.
- Keep logs private; review them regularly.
- Send server error emails to the admin (Django's `ADMINS` setting).
- Keep a simple list of who has admin access and remove access when someone leaves.

---

## 12. Deployment checklist

- [ ] HTTPS enabled and all HTTP redirected to HTTPS
- [ ] `DEBUG = False`
- [ ] Strong, unique `SECRET_KEY` from environment
- [ ] `ALLOWED_HOSTS` set
- [ ] Secure cookie settings on
- [ ] Admin URL changed; admin accounts use strong passwords
- [ ] Database user has limited permissions
- [ ] Media folder cannot run scripts
- [ ] Upload limits and type checks active
- [ ] CSRF and auto-escaping verified on all forms
- [ ] Backups running and a restore tested
- [ ] Privacy Policy and Cookie Notice published
- [ ] Run `python manage.py check --deploy` and fix every warning
- [ ] Next.js proxy forwards `/api`, `/accounts` and `/media` to Django
- [ ] No secrets in `NEXT_PUBLIC_` variables or frontend code
- [ ] Security headers set in `next.config.js`
- [ ] `npm audit` run and serious issues fixed
- [ ] Protected API endpoints tested without login (must be refused)

---

## 13. Regular maintenance

| How often | Task |
|---|---|
| Weekly | Review reports and flagged content; check error emails |
| Monthly | Update Django, Python and npm packages (Next.js, React, GSAP); run `npm audit`; review admin accounts |
| Every 3 months | Restore a backup as a test; replace API keys if needed |
| After any incident | Change affected passwords and keys, then write down what happened |
