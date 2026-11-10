# 02 — Deployment

How to take a local change and put it on `https://www.pawinplc.com`.

Two independent halves:

- **Backend** (FastAPI, `/root/backend`) — needs a service restart.
- **Frontend** (React/Vite, static `dist/`) — needs a build and a file copy.

Deploy the backend first if the frontend calls new endpoints.

---

## 0. Before you deploy

```bash
# backend type/compile sanity
cd /home/mrdino/Desktop/DTC/Pawin/backend
python3 -m py_compile app/main.py

# frontend build sanity
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend
npm run build
```

Always back up the database first:

```bash
ssh pawin "mysqldump -u root -p pawin > ~/pawin-$(date +%F-%H%M).sql"
```

---

## 1. Backend — automated (`deploy.sh`)

```bash
cd /home/mrdino/Desktop/DTC/Pawin/backend
./deploy.sh
```

The script:

1. Prompts for the SSH password.
2. `rsync`s `app/` (and supporting scripts) to `/root/backend/`, excluding
   `venv/`, `__pycache__/`, `*.pyc`, `pawin_local.db`, and `.env*`
   (except `.env.production`).
3. On the server, copies `.env.production` → `.env` (forces MySQL in production).
4. Runs an idempotent migration: creates missing tables and `ALTER TABLE`s
   missing columns.
5. Seeds the admin user (`create_admin.py`) — skips if it exists.
6. Runs the auth migration (`migrate_auth.py`).
7. Restarts `pawin-backend` and prints its status.

Requirements: `sshpass` (`sudo apt install sshpass`) and `rsync`.

If anything fails, `set -e` stops the script — read the last lines of output.

---

## 2. Backend — manual deploy

Useful when `rsync`/`sshpass` is unavailable or you want to deploy a single file.

```bash
# 1) upload the changed files
rsync -aP ./app/ pawin:/root/backend/app/

# 2) restart
ssh pawin "systemctl restart pawin-backend"

# 3) verify
ssh pawin "systemctl status pawin-backend --no-pager | head -15"
ssh pawin "journalctl -u pawin-backend -n 40 --no-pager"
curl -s https://www.pawinplc.com/api/ | head
```

### Single file

```bash
scp ./app/main.py pawin:/root/backend/app/main.py
ssh pawin "systemctl restart pawin-backend"
```

### Running migrations only

```bash
ssh pawin 'cd /root/backend && source venv/bin/activate && set -a && source .env && set +a && python3 -c "
from app.database import engine, Base
from app import models
Base.metadata.create_all(engine)
print(\"tables ok\", engine.url)
"'
```

---

## 3. Frontend — build and upload

```bash
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend

# 1) build (outputs to dist/)
npm run build

# 2) upload the build
rsync -aP --delete ./dist/ pawin:/home/pawinplc/htdocs/www.pawinplc.com/
```

`--delete` removes stale asset files from previous builds. Keep it — Vite
fingerprints asset names, so old files just accumulate otherwise.

### If the web root is different

```bash
ssh pawin "grep -R '^ *root ' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/"
```

Use whatever path that prints.

### Cache-busting check

After upload:

```bash
ssh pawin "ls -l /home/pawinplc/htdocs/www.pawinplc.com/assets | tail"
```

Then hard-reload the browser (`Ctrl+Shift+R`) and confirm the new JS filename
in DevTools → Network.

---

## 4. Verify the deployment

| Check | Command / action |
|---|---|
| API reachable | `curl -s -o /dev/null -w "%{http_code}\n" https://www.pawinplc.com/api/` → `200` |
| Backend running | `ssh pawin "systemctl is-active pawin-backend"` → `active` |
| No backend crash loop | `ssh pawin "journalctl -u pawin-backend -n 30 --no-pager"` |
| Site loads | open `https://www.pawinplc.com` |
| Admin login works | `https://www.pawinplc.com/admin-login` |
| New endpoint exists | `curl -s https://www.pawinplc.com/api/openapi.json \| grep -o '"/api/users/[a-z{}/]*"'` |
| Users CRUD | Admin → Users → Add / Edit / Delete |

---

## 5. Rollback

**Backend**

```bash
ssh pawin "cd /root/backend && git rev-parse HEAD"   # if the server tracks git
# otherwise re-deploy the previous local version:
cd /home/mrdino/Desktop/DTC/Pawin/backend
./deploy.sh
```

**Frontend** — keep the previous `dist/` folder locally before uploading:

```bash
mv dist dist-new && cp -r dist-old dist   # then re-upload dist/
```

**Database**

```bash
ssh pawin "mysql -u root -p pawin < ~/pawin-YYYY-MM-DD-HHMM.sql"
```

---

## 6. Environment variables

The backend reads `.env` from `/root/backend/.env`. Production uses MySQL.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MySQL connection string, database `pawin` |
| `SECRET_KEY` | JWT signing key |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Image/video uploads |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth |
| `VITE_API_URL` | Frontend API base (build time) |

Changing `.env` **requires a restart**:

```bash
ssh pawin "systemctl restart pawin-backend"
```

> Frontend env vars are compiled into the bundle at build time. Re‑run
> `npm run build` after changing `VITE_API_URL`.

---

## 7. Quick reference

```bash
# Backend
cd ~/Desktop/DTC/Pawin/backend && ./deploy.sh

# Frontend
cd ~/Desktop/DTC/Pawin/pawin-frontend && npm run build \
  && rsync -aP --delete ./dist/ pawin:/home/pawinplc/htdocs/www.pawinplc.com/

# Restart + check
ssh pawin "systemctl restart pawin-backend && systemctl status pawin-backend --no-pager | head -10"
```
