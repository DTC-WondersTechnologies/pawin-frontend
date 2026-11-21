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