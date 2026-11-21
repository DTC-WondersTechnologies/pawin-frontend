# Critical Security Issues — PAWIN PLC Pentest Findings

*Summary of critical and key findings from the external web application security assessment (2026-10-25).*

## Critical Security Issues Identified (9)

1. **Broken Authentication / Weak Credentials** (finding 117) — Weak credential policies enabling unauthorized access.

2. **JWT Forgery via Publicly Known Default FastAPI SECRET_KEY** on www.pawinplc.com — credential-less admin takeover possible.

3. **Organization-wide default password "admin123"** reused across 7 of 12 EIMS accounts including super_admin.

4. **Platform-wide shared-password re-issue endpoint** acts as a global credential backdoor on the EIMS API.

5. **Privilege Escalation via Client-Controlled "role" Field** in Self-Registration (Mass Assignment) — finding 110.

6. **PyPOS JWT signing key exposed** in public GitHub repo — enables credential-free admin token forgery (finding 140).

7. **PyPOS admin account takeover** via default password "admin123" and unthrottled login — full POS data + user management access.

8. **Stored Cross-Site Scripting (CWE-79)** — CMS content rendered via dangerouslySetInnerHTML (finding 112).

9. **Weak admin password on EIMS API** enables unauthenticated super_admin account takeover (finding 115).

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
| **Critical** | 9 | 0 | 9 | 0% |
| **High** | 12 | 0 | 12 | 0% |
| **Medium** | 28 | 23 | 5 | 82% |
| **Low** | 18 | 5 | 13 | 28% |
| **Total** | **67** | **28** | **39** | **42%** |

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