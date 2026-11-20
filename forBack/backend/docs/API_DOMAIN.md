# PAWIN Backend — Dedicated API Domain (`api.pawinplc.com`)

This document records the decision to expose the FastAPI backend under a dedicated
subdomain `api.pawinplc.com`, and the exact steps/environment required to make it work
safely (DNS, reverse proxy, SSL, Google OAuth, CORS, database).

---

## Current Production Setup (before this change)

| Layer | Value |
|---|---|
| Frontend (Vite/React) | Served by Nginx at `https://www.pawinplc.com` |
| Backend (FastAPI/Uvicorn) | systemd service `pawin-backend`, listening on **port 8000** |
| Nginx routing | `www.pawinplc.com.conf` → `location /api { proxy_pass http://127.0.0.1:8000; }` |
| Domain DNS authority | **DreamHost** (`ns1/ns2/ns3.dreamhost.com`) — NOT Cloudflare (DNS-only) |
| Certificates | Let's Encrypt, terminating on the VPS (`https://www.pawinplc.com` shows `CN=TR2`) |
| Database | Percona MySQL, DB `www.pawinplc.com/pawinplc` (not managed inside CloudPanel) |

> The domain is **DNS-only at DreamHost**. It is **not** an active Cloudflare zone,
> so Cloudflare cannot terminate TLS for `pawinplc.com` today.

Goal: a **cleaner, separate** API hostname without moving the database or changing how
the backend runs.

---

## Decision: Same Backend & Same Database (no migration)

`api.pawinplc.com` is exposed via a **reverse proxy to the existing backend**:

```
Browser / client
      │  https://api.pawinplc.com/api/...
      ▼
Nginx (api.pawinplc.com server block)
      │  proxy_pass http://127.0.0.1:8000
      ▼
pawin-backend (FastAPI, port 8000, systemd)
      │  reads same DB as www
      ▼
Percona MySQL  →  pawinplc  (UNCHANGED, no migration)
```

- **Do NOT** create a new database or a new DB user in CloudPanel for this site.
  The reverse proxy needs none. The backend continues to read `pawinplc`.
- **Do NOT** export/import the DB anywhere. There is no data copy in this design.

---

## DNS — DreamHost (in progress)

Create an **A record** in the DreamHost panel for `pawinplc.com`:

| Field | Value |
|---|---|
| Name (Host) | `api` (bare subdomain only — DreamHost appends `.pawinplc.com`) |
| Type | `A` |
| Value | `162.0.224.233` |
| TTL | Default (5 minutes) |

**Status: record entered but NOT yet publishing** (as of this writing) — `dig`
against ns1/ns2/ns3.dreamhost.com still returns NXDOMAIN for `api.pawinplc.com`.

Verify with (must return `162.0.224.233` before continuing):
```bash
dig @ns1.dreamhost.com api.pawinplc.com A
dig @ns2.dreamhost.com api.pawinplc.com A
dig @ns3.dreamhost.com api.pawinplc.com A
```

If it stays empty after ~1 hour, open a DreamHost support ticket:
> "A record `api` → `162.0.224.233` for pawinplc.com shows in the panel but is not
> returned by ns1/ns2/ns3.dreamhost.com (NXDOMAIN)."

> AAAA record is NOT needed. The error mentioning AAAA is only because resolvers query
> both A and AAAA; the actual blocker is the missing/pending **A** record.

---

## CloudPanel — Reverse Proxy Site (NOT a Python site)

The backend is already running as systemd service `pawin-backend` on port 8000.
Because it is NOT deployed as a CloudPanel-managed Python app, use a **Reverse Proxy**
site (Forwarding only). A Python site would try to run the app itself, which is wrong here.

1. CloudPanel → **Sites** → **+ Add Site** → **Reverse Proxy** tab → Domain `api.pawinplc.com` → **Add**.
2. Open the site → **Reverse Proxy**:
   - Proxy Passthrough: `127.0.0.1`
   - Port: `8000`
3. **SSL/TLS** → Let's Encrypt for `api.pawinplc.com` → Force HTTPS **on**.
   - (The cert will fail with `NXDOMAIN` until the DreamHost A record resolves.
     Until then you may temporarily leave it HTTP; add TLS once DNS is live.)
4. Confirm `dig api.pawinplc.com A` → `162.0.224.233`, then verify:
   ```bash
   curl -k https://api.pawinplc.com/api/        # or over http while cert pending
   curl -s http://api.pawinplc.com/api/health   # adjust to a real route if needed
   ```

---

## Google OAuth — Redirect URI (MANDATORY before using api.pawinplc.com for login)

Changing the API origin breaks the OAuth flow unless the **redirect URI** is updated in
**both** places:

### 1. Google Cloud Console
APIs & Services → OAuth consent screen / Credentials → the **PAWIN PLC** web client →
**Authorized redirect URIs** must include the **full callback paths**:

```
https://www.pawinplc.com/api/auth/google/callback
https://api.pawinplc.com/api/auth/google/callback
```

(For local dev, add `http://localhost:8000/api/auth/google/callback` if needed.
`http://localhost:5173` belongs in Authorized **JavaScript origins**, not redirect URIs.)

> Propagation: Google notes it may take **5 minutes to a few hours** to take effect.

### 2. Backend environment
In the backend `.env` / `.env.production`:

```
GOOGLE_REDIRECT_URI=https://api.pawinplc.com/api/auth/google/callback
```

Then restart:
```bash
systemctl restart pawin-backend
```

### Client secret
If the OAuth client secret was rotated, confirm the value in the backend `.env` /
`.env.production` matches the **current** secret shown in Google Console; otherwise
Google login is rejected.

---

## CORS

Once the frontend (origin `https://www.pawinplc.com`) calls `https://api.pawinplc.com`,
it is a cross-origin request. The backend CORS allowlist must include both origins.

Current CORSMiddleware in `app/main.py` (`allow_origins=[...]`) must contain (at least):
```
https://www.pawinplc.com
https://api.pawinplc.com
```
Update it, then restart `pawin-backend`.

---

## Frontend `api.ts` base URL

- **Today (same-origin):** base URL is `/api` (relative). No CORS.
- **After cutover to `api.pawinplc.com`:** change base URL to `https://api.pawinplc.com/api`.
  This is optional; keep `/api` if you prefer to stay same-origin and only use
  `api.pawinplc.com` as an external consumer endpoint.

---

## Does the AAAA error mean I need an AAAA record?

No. AAAA is optional. Let's Encrypt queries both A and AAAA; a missing AAAA is normal
and harmless (see `www`, which also has no AAAA yet serves fine). The real blocker is the
**A** record not resolving.

---

## Checklist

- [ ] DreamHost A record `api` → `162.0.224.233` resolves on ns1/ns2/ns3 (`dig`)
- [ ] CloudPanel reverse-proxy site for `api.pawinplc.com` → `127.0.0.1:8000`
- [ ] Let's Encrypt cert issued for `api.pawinplc.com`
- [ ] Google Console redirect URI `https://api.pawinplc.com/api/auth/google/callback` added
- [ ] Backend `.env.production` `GOOGLE_REDIRECT_URI` updated; backend restarted
- [ ] Backend CORS allowlist includes `https://api.pawinplc.com`; backend restarted
- [ ] (Optional) Frontend `api.ts` base URL → `https://api.pawinplc.com/api`
- [ ] Database left untouched (`pawinplc`, no migration)