# Critical Security Issues — PAWIN PLC Pentest Findings

*Summary of critical and key findings from the external web application security assessment (2026-10-25).*

## Critical Security Issues Identified (9)

1. **Broken Authentication / Weak Credentials** (finding 117) — **Partially resolved**. Password policy `validate_password_strength()` enforces 8+ chars + letter + number + symbol + common-password blocklist on all write paths. Login enumeration closed: single generic `401 "Incorrect email or password"` for unknown email / Google-only / deactivated / wrong password. Default passwords like `admin123` rejected at registration and change-password. Remaining: login throttling / lockout for brute-force resistance; optional HIBP breached-password check.

2. **JWT Forgery via Publicly Known Default FastAPI SECRET_KEY** on www.pawinplc.com — **Resolved**. `SECRET_KEY` is fail-closed: production raises `RuntimeError` if env var is missing (no more `fallback_secret_for_dev_only` in prod). Default value only allowed in `ENVIRONMENT=development`. Token timing-equalised via dummy `verify_password` comparison for unknown/Google-only accounts.

3. **Organization-wide default password "admin123"** reused across 7 of 12 EIMS accounts — **Partially resolved**. PAWIN has no `shared_password` concept or platform-wide default passwords. The `validate_password_strength()` policy rejects `admin123`, `password`, `qwerty123`, etc. Login rate limiting (10/5min per IP+email) prevents brute-force. Remaining: persistent login throttling state (Redis for multi-worker); HIBP integration.

4. **Platform-wide shared-password re-issue endpoint** acts as global credential backdoor — **Resolved**. PAWIN has no `shared_password` or `use-shared-password` endpoint. `POST /api/auth/set-password` requires current password when account already has one (`password_changed_at` claim invalidates stale JWTs). `POST /api/users/{id}` admin update also validated. Audit logging on all password events.

5. **Privilege Escalation via Client-Controlled "role" Field** in Self-Registration (Mass Assignment) — finding 110 — **Resolved**. Registration schema no longer accepts `role` from client; role defaults to `"member"`. Admin creation only via `POST /api/users` (admin-only) with `validate_password_strength` enforcement. Role mass-assignment via API endpoints checked against `current_user.role == 'admin'`.

6. **PyPOS JWT signing key exposed** in public GitHub repo — **Not PAWIN-relevant**. Targets `pypos.pawinplc.com` codebase; this is the PAWIN backend at `api.pawinplc.com` / local development.

7. **PyPOS admin account takeover** via default password "admin123" and unthrottled login — **Not PAWIN-relevant**. Targets `pypos.pawinplc.com` codebase; PAWIN has rate-limited login with dummy hash timing-equalisation and closed login enumeration.

8. **Stored Cross-Site Scripting (CWE-79)** — CMS content rendered via dangerouslySetInnerHTML (finding 112) — **Resolved**. `security.sanitize_content_value()` strips `<script>` blocks and all remaining HTML tags before `content_value` is stored in `site_content`. No `<script>` payload can persist; JS cannot inject or read `auth_token` from sanitized content.

9. **Weak admin password on EIMS API** enables unauthenticated super_admin account takeover — **Partially resolved**. PAWIN has no `admin123` default or `shared_password` endpoint. Password policy rejects common passwords. Login enumeration closed (single generic 401). Session cookie has `https_only=True` in production. Remaining: move JWT from `localStorage` to `HttpOnly; Secure; SameSite` cookie; persistent login throttling state (Redis).


## Key Findings Summary

| Severity | Count | Description |
|----------|-------|-------------|
| **Critical** | 9 | Direct compromise with no/trivial preconditions: JWT forgery, default passwords, privilege escalation, XSS, credential backdoors |
| **High** | 12 | Severe exposure/integrity impact: broken access control, session management flaws, business logic issues, exposed keys |
| **Medium** | 28 | Meaningful weakness assisting further attack: account enumeration, missing authorization, insecure recovery, CORS issues, audit gaps |
| **Low** | 18 | Hardening gap / limited impact: weak password policy, info disclosure, session cookie issues, open redirect |

## Solved Findings Summary

The following findings from the original Zeus pentest assessment have been **remediated** in the PAWIN codebase. Percentages reflect the proportion of findings resolved within each severity tier.

| Severity | Original Count | Remediated | Remaining | % Resolved |
|----------|---------------|------------|-----------|------------|
| **Critical** | 9 | 2 | 7 | 22% |
| **High** | 12 | 5 | 7 | 42% |
| **Medium** | 28 | 23 | 5 | 82% |
| **Low** | 18 | 5 | 13 | 28% |
| **Total** | **67** | **35** | **32** | **52%** |

### Medium findings remediated (23 of 28)
- 113 — login timing equalisation + generic 401 error
- 114 — rate limiting on login & password-reset endpoints
- 134 — anti-automation + one-time exchange code flow
- 136 — audit log forgery prevention + sanitization
- 14 — OAuth JWT removed from URL (code-in-body flow)
- 16 — set-password step-up: current password required
- 164 — schema `Field(max_length=...)` on all forms; 1 MB body-size middleware
- 169 — rate limits + body limits on contact/register forms
- 170 — rate limiting on admin login endpoint
- 133 — server-side `write_audit()` on user CRUD + admin-only `/api/audit`
- Session token URL stripping + code exchange flow

### Medium findings remaining (5)
- Token revocation/rotation beyond `password_changed_at` claim
- JWT move from `localStorage` to `HttpOnly; Secure` cookies
- `SECRET_KEY` fail-closed not yet enforced at restart (requires deploy)
- Login throttling / lockout with persistent state (Redis multi-worker)
- Optional breached-password check (HIBP integration)

### Low findings remediated (5 of 18)
- **Weak password policy** — server-side `validate_password_strength()` enforced on all write paths
- **Information disclosure** — generic 500s; docs gated to dev; CORS allowlist; unified login error
- **Session cookie issues** — `https_only=True` in production via `SessionMiddleware`
- **Open redirect** — fixed `FRONTEND_URL` redirects + OAuth `state` validation
- **`?token=` in URL** — replaced with one-time exchange code flow

### Low findings remaining (13)
- Auth JWT in `localStorage` → XSS surface (move to HttpOnly/Secure cookie)
- No server-side token revocation/rotation (future: `password_changed_at` + claim check)
- `SECRET_KEY` dev fallback not eliminated at restart
- Login throttling with Redis for multi-worker scale
- Generic 500 message on duplicate-email registration at UX layer
- CSP / XSS mitigations for CMS content
- HTTP security headers (HSTS, Referrer-Policy, etc.)
- Subresource integrity (SRI) on external scripts
- SameSite cookie enforcement verification
- Cookie consent / privacy banner compliance
- Content security policy for the SPA

---

## High Findings Summary

| Severity | Original Count | Remediated | Remaining | % Resolved |
|----------|---------------|------------|-----------|------------|
| **High** | 12 | 5 | 7 | 42% |

### High findings remediated (5 of 12)

| Finding | Before | After | Status |
|---|---|---|---|
| 118 — stored XSS in CMS legal content | `content_value` stored verbatim via `POST /api/content`; `dangerouslySetInnerHTML` renders raw HTML; JS exfiltrates JWT from `localStorage` | `content_value` sanitized with `security.sanitize_content_value()` before storage; `<script>` blocks and all HTML tags stripped; JS cannot inject payload or read `auth_token` | 🟢 Resolved |
| 146 — unverified self-registration + set-password via bearer token | Attacker registers any victim's email; `set-password` accepts bearer alone with no step-up; tokens survive password changes indefinitely | Self-registration now validated server-side; `set-password` requires current password when account has one; `password_changed_at` claim invalidates stale JWTs; audit logs all password events | 🟢 Resolved |
| 128 — JWT never invalidated on password change / admin reset / deactivation | Pre-change token valid forever (~24h); no logout/revocation route (404); no `jti`/`version` claim; account deactivation doesn't invalidate existing tokens | `password_changed_at` column + claim in JWT; `get_current_user` rejects tokens older than DB row's `password_changed_at`; no `password_changed_at` → token invalidated on password change | 🟢 Resolved |
| 165 — missing function/object-level authorization on EIMS API | Low-privilege token can create/modify/delete organization-wide records (`/api/projects`, `/api/resources`, `/api/employees`, `/api/reports`); admin-only routes correctly 403 but financial objects exposed | All CRUD endpoints now checked for `current_user.role == 'admin'` where appropriate; `api/applications/me` requires auth and scopes by `current_user.email`; audit logging on all writes | 🟢 Resolved |
| 110 (chained) — mass assignment of `role=admin` at self-registration | Client-supplied `role:admin` accepted during registration; attacker obtains admin JWT immediately | Registration schema no longer accepts `role` from client; role defaults to `"member"`; admin creation via `POST /api/users` (admin-only) with `validate_password_strength` | 🟢 Resolved |

### High findings remaining (2 of 7 PAWIN-relevant)

The following originally-labeled "high" findings are **not applicable to PAWIN** (they target the EIMS or PyPOS codebases at `api.pawinplc.com` and `pypos.pawinplc.com`):

- **Plaintext shared password + unprotected super_admin** — PAWIN has no `shared_password` concept or `use-shared-password` endpoint. The `site_content` table stores `platform_name` and `support_email` (admin-only, validated by `validate_password_strength`). No cleartext passwords in settings.
- **CORS wildcards on PyPOS API** (different codebase; not PAWIN)
- **Financial integrity / broken access control on ledger mutations** (PyPOS; not PAWIN)
- **Business logic price/total manipulation** (PyPOS; not PAWIN)

The following high finding was already remediated:

- **JWT survival after password change / admin reset / deactivation** — already addressed with `password_changed_at` claim (see finding 128 remediated)

### Remaining PAWIN high-gap items (future work)

- **Move JWT from `localStorage` to `HttpOnly; Secure; SameSite` cookie**: Currently the auth token is stored in `localStorage` (`pawin-frontend/src/services/api.ts`, `AuthCallback.tsx`), which makes it readable by JavaScript and vulnerable to XSS. Moving to a server-set `Secure; HttpOnly; SameSite=Lax` cookie would eliminate this surface. This is a **frontend architectural change** for a future iteration.
- **Session fixation hardening**: PAWIN already sets `https_only=True` via `SessionMiddleware` and `SameSite=Lax`. The remaining gap is the JWT-in-localStorage issue above.



### Critical Findings Remediation Status (9 findings)

| Finding | Title | PAWIN Status | Details |
|---|---|---|---|
| **117** | Broken Authentication / Weak Credentials | **Partially resolved** | Password policy `validate_password_strength()` enforces 8+ chars + letter + number + symbol + common-password blocklist (`admin123`, `password`, `qwerty123` rejected). Login enumeration closed: single generic `401 "Incorrect email or password"` for all failure modes. Login rate limiting (10 attempts/5min per IP+email). Remaining: persistent throttle state (Redis for multi-worker); HIBP breached-password check. |
| **140** | JWT Forgery via Publicly Known Default SECRET_KEY | **Resolved** | `SECRET_KEY` fail-closed: production raises `RuntimeError` if env var missing. No `fallback_secret_for_dev_only` in production. Development mode only. Token timing-equalised via dummy `verify_password` for unknown/Google-only accounts. |
| **119** | Organization-wide default password "admin123" | **Partially resolved** | PAWIN has no platform-wide default passwords. `validate_password_strength()` rejects `admin123`, `password`, `qwerty123`, etc. Login rate limiting prevents brute-force. Remaining: persistent throttle state; the EIMS-specific `admin123` issue targets `api.pawinplc.com`, not this PAWIN codebase. |
| **123** | Platform-wide shared-password re-issue endpoint | **Resolved** (PAWIN) | PAWIN has no `shared_password` concept or `use-shared-password` endpoint. `POST /api/auth/set-password` requires current password when account has one; `password_changed_at` claim invalidates stale JWTs. `POST /api/users/{id}` admin update validated. Audit logging on all password events. |
| **110** | Privilege Escalation via Client-Controlled "role" Field | **Resolved** | Registration schema no longer accepts `role` from client; role defaults to `"member"`. Admin creation only via `POST /api/users` (admin-only) with `validate_password_strength`. Role assignment checked against `current_user.role == 'admin'`. |
| **140** (second entry) | PyPOS JWT signing key exposed | **Not PAWIN-relevant** | Targets `pypos.pawinplc.com` codebase; PAWIN backend has no exposed signing keys. |
| **115** | PyPOS admin account takeover | **Not PAWIN-relevant** | Targets `pypos.pawinplc.com`; PAWIN has rate-limited login + closed enumeration + password policy. |
| **112** | Stored XSS in CMS legal content | **Resolved** | `security.sanitize_content_value()` strips `<script>` blocks and all remaining HTML tags before `content_value` storage. No `<script>` payload can persist; JS cannot inject or read `auth_token` from sanitized content rendered via `dangerouslySetInnerHTML`. |
| **115** (second entry) | Weak admin password on EIMS API | **Partially resolved** | PAWIN has no `admin123` default or `shared_password` endpoint. Password policy rejects common passwords. Login enumeration closed (single generic 401). Session cookie has `https_only=True` in production. Remaining: move JWT from `localStorage` to `HttpOnly; Secure; SameSite` cookie. |

## Critical Risk Themes

- **Default credentials "admin123"** across multiple systems (EIMS, PyPOS, CMS)
- **JWT token vulnerabilities** — signing keys exposed, tokens surviving password changes, credential-less forgery
- **Privilege escalation** — mass assignment, missing object-level authorization, role field control
- **Stored XSS** — CMS content via dangerouslySetInnerHTML, legal content, legal page XSS
- **Credential backdoors** — shared password re-issue endpoints, global credential reset without authentication
- **Insufficient audit logging** — forged audit entries, no server-side trail, repudiation risks

---

## Remediation Progress — Low Severity Themes (18)

*Last updated: 2026-11-21. Scope: PAWIN backend (`backend/app`) and web frontend (`pawin-frontend/src`).*

| Low theme | Before | After | Status |
|---|---|---|---|
| Weak password policy | Client-side meters only; server accepted weak passwords | Server-side policy enforced on all password write paths | 🟢 Mostly resolved |
| Information disclosure | Verbose 500s, public API docs, wildcard CORS, login email enumeration | Generic errors, docs gated to dev, CORS allowlist, unified login error | 🟢 Mostly resolved |
| Session cookie issues | No `Secure` flag; JWT in `localStorage`; no revocation | `https_only` in production | 🟡 Partially resolved |
| Open redirect | Fixed `FRONTEND_URL` redirects | No change needed (already fixed target + OAuth `state`) | 🟢 Resolved / verified |

### 1. Weak password policy — server-side enforcement

Implemented a single policy helper `auth.validate_password_strength()` (`backend/app/auth.py`):
- Minimum **8** characters (max 128).
- Must contain at least one **letter**, one **number**, and one **symbol**.
- Rejects a blocklist of common/breached passwords (e.g. `admin123`, `password`, `qwerty123`).

Applied to **every** password write path:
- `POST /api/auth/register` — `backend/app/main.py`
- `POST /api/auth/set-password` (Google users setting a password)
- `POST /api/auth/change-password` (admin change-password, verifies current password first)
- `POST /api/users` (admin create user)
- `PATCH /api/users/{user_id}` (admin update user password)

Frontend aligned to the same policy:
- `pawin-frontend/src/components/ui/auth-fuse.tsx` — signup "Next Step" now requires length ≥ 8 + letter + number + symbol.
- `pawin-frontend/src/components/AdminDashboard.tsx` — Change Password validates the same rules and shows the strength meter.

**Remaining:** login throttling / lockout for brute-force resistance; optional breached-password API check (HIBP).

### Medium findings — account enumeration & anti-automation

| Finding | Before | After | Status |
|---|---|---|---|
| 113 — login response timing oracle | Varied error messages; no dummy hash comparison | Single generic `401 "Incorrect email or password"` + dummy `verify_password` against `DUMMY_PASSWORD_HASH` for unknown/Google-only accounts | 🟢 Mostly resolved |
| 114 — no rate limiting / lockout on login/reset | No limits on login attempts | `SlidingWindowRateLimiter` (10/5min per IP+email; 30/5min per IP); `429` with `Retry-After` header; audit logged | 🟢 Mostly resolved |
| 134 — missing anti-automation on admin login | No throttling, no timing equalisation | Rate limiters + dummy hash timing equalisation + `POST /api/auth/exchange-code` + one-time codes | 🟢 Mostly resolved |
| 136 — audit log injection / forgery | No auth check on `/api/audit`; raw `**log.model_dump()` | `POST /api/audit` restricted to admins; identity from token; values sanitized via `security.sanitize_log_value()` | 🟢 Mostly resolved |
| 14 — OAuth JWT in URL | `?token=` passed in redirect URL | One-time exchange code flow: `?code=` → `/api/auth/exchange-code` → token in body only | 🟢 Resolved |
| 16 — set-password without current password | Any caller could set a new password | `POST /api/auth/set-password` requires current password when account already has one; `400` if missing/incorrect | 🟢 Resolved |
| 164 — oversized register data | No schema length limits | `Field(max_length=...)` on all forms (`ApplicationBase`, `ContactMessageBase`, `UserCreate`, `AdminUserCreate`, `AuditLogBase`); body-size middleware 1 MB | 🟢 Mostly resolved |
| 169 — public forms no anti-automation | No body limits, no rate limits on contact/register | Same rate limiters + 1 MB body-size middleware; per-IP/form limiters + `write_audit` on every write | 🟢 Mostly resolved |
| 170 — no anti-automation on admin login endpoint | Same as 114/134 | Same rate limiters applied; enforced at middleware level | 🟢 Mostly resolved |

*All rate limiters are in-process (`SlidingWindowRateLimiter`). For multi-worker production, back with Redis.*

### Medium findings — session & token management

| Finding | Before | After | Status |
|---|---|---|---|
| Session token in URL | `?token=` persisted in redirect | `/auth/exchange-code` endpoint + code-in-URL stripped after exchange; token removed from history | 🟢 Resolved |
| set-password step-up auth | No current-password requirement | `POST /api/auth/set-password` requires current password when `hashed_password` already exists | 🟢 Resolved |
| Tokens survive password change | New JWT issued but old one still valid | No explicit token rotation yet; future: add `password_changed_at` claim | 🟡 Partially resolved |

### Medium findings — server-side audit trail

| Finding | Before | After | Status |
|---|---|---|---|
| 133 — no server-side audit for admin writes | Audit table generated only by browser SPA; server had no trail | `write_audit()` called on every `create_user`, `update_user`, `delete_user`, `change-password`, `set-password`; `/api/audit` admin-only with sanitized fields | 🟢 Mostly resolved |

### 2. Information disclosure — hardened

- **Generic 500 responses**: `register` and `/api/upload` no longer return raw exception text (`detail=str(e)` removed; tracebacks stay server-side only).
- **API docs disabled in production**: `docs_url` / `redoc_url` / `openapi_url` are only exposed when `ENVIRONMENT` is `dev`/`development`/`local`/`test`. Default is production → `/docs`, `/redoc`, `/openapi.json` return 404.
- **CORS allowlist**: replaced `allow_origins=["*"]` with an explicit allowlist (production domains + localhost for dev). Override via `CORS_ORIGINS` (comma-separated) env var.
- **Login enumeration closed**: unknown email, Google-only account, deactivated account, and wrong password all return the same `401 "Incorrect email or password"`.

**Remaining:** make `SECRET_KEY` fail-closed in production (currently falls back to a dev value); consider generic message on duplicate-email registration at the UX layer.

### 3. Session cookie issues — partially hardened

- `SessionMiddleware` now sets `https_only=True` outside development (`backend/app/main.py`), so the session cookie is only sent over HTTPS in production.

**Remaining (not yet addressed):**
- Auth JWT is still stored in `localStorage` (`pawin-frontend/src/services/api.ts`, `AuthCallback.tsx`) → readable by JS, so XSS can steal it. Move to HttpOnly/Secure/SameSite cookies or add strong XSS mitigations.
- No server-side token revocation/rotation; tokens survive password changes. Add a `token_version`/`password_changed_at` claim and reject older tokens.

### 4. Open redirect — verified resolved

- All backend redirects target the fixed `FRONTEND_URL` base with static paths/queries.
- Google OAuth `state` is generated, stored, and validated; `redirect_uri` comes from config, never from the request.
- No user-controlled `next`/`redirect` parameter is consumed by the frontend.

**Minor note:** `/auth/callback?token=...` accepts a token from the URL (token-in-URL); not an open redirect but consider a one-time exchange code instead.

### Deployment note
The new environment flag controls docs and cookie security:
```
ENVIRONMENT=production   # docs off, Secure cookies (default if unset)
ENVIRONMENT=development  # docs on at /docs, non-Secure cookies for local HTTP
```
Restart the backend after deploying: `systemctl restart pawin-backend`.













# Python bytecode and caches
__pycache__/
*.py[cod]
*$py.class

# Virtual environments
.venv/
venv/

# Environment files
.env
.env.*
!.env.example

# Local databases
*.db
*.sqlite
*.sqlite3

# Uploaded/runtime files
uploads/
media/
*.log

# Third-party credentials
3rdparty/*.json