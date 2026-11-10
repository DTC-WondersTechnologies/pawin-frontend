# 04 — Troubleshooting

Fast diagnosis for the problems we actually hit on this stack.

---

## 1. First five commands

```bash
ssh pawin "systemctl is-active pawin-backend"
ssh pawin "systemctl status pawin-backend --no-pager | head -20"
ssh pawin "journalctl -u pawin-backend -n 80 --no-pager"
ssh pawin "tail -n 50 /var/log/nginx/error.log"
curl -s -o /dev/null -w "%{http_code}\n" https://www.pawinplc.com/api/
```

---

## 2. Backend will not start

**Symptom:** `systemctl status pawin-backend` shows `failed` / `activating (auto-restart)`.

```bash
ssh pawin "journalctl -u pawin-backend -n 100 --no-pager"
```

| Log line | Cause | Fix |
|---|---|---|
| `ModuleNotFoundError` | Missing dependency | `cd /root/backend && source venv/bin/activate && pip install -r requirements.txt` |
| `sqlalchemy.exc.OperationalError` | MySQL down / bad `DATABASE_URL` | check MySQL, then `cat /root/backend/.env` |
| `Access denied for user` | Wrong DB credentials | update `.env`, restart |
| `Address already in use` | Port 8000 taken | `ss -tlnp \| grep 8000`, kill the stale process |
| `SyntaxError` / `ImportError` | Broken deploy | re-run `./deploy.sh` from the repo |

Restart:

```bash
ssh pawin "systemctl restart pawin-backend"
```

---

## 3. Site shows old content

The browser is holding an old bundle.

```bash
# rebuild locally
cd ~/Desktop/DTC/Pawin/pawin-frontend
npm run build
rsync -aP --delete ./dist/ pawin:/home/pawinplc/htdocs/www.pawinplc.com/
```

Then hard reload: `Ctrl+Shift+R` (Linux/Windows) or `Cmd+Shift+R` (macOS).
Confirm the new filename in DevTools → Network.

---

## 4. API returns 404 / 502

| Code | Meaning | Check |
|---|---|---|
| `502 Bad Gateway` | nginx cannot reach uvicorn | `systemctl is-active pawin-backend`, `ss -tlnp \| grep 8000` |
| `404` on a new endpoint | backend not redeployed/restarted | `curl -s .../api/openapi.json \| grep users`, then redeploy |
| `403` | not an admin / inactive account | check the account's role and active flag |
| `401` | token missing or expired | log out and back in |
| `500` | unhandled exception | `journalctl -u pawin-backend -n 100` |

Nginx config problems:

```bash
ssh pawin "nginx -t && systemctl reload nginx"
```

---

## 5. Database

```bash
# open the shell
ssh pawin "mysql -u root -p pawin"

# quick checks
SHOW TABLES;
SELECT id, email, role, is_active FROM users ORDER BY created_at DESC LIMIT 10;
SELECT COUNT(*) FROM users;
DESCRIBE users;   -- confirm new columns exist
```

Backup / restore:

```bash
ssh pawin "mysqldump -u root -p pawin > ~/pawin-$(date +%F-%H%M).sql"
ssh pawin "mysql -u root -p pawin < ~/pawin-YYYY-MM-DD-HHMM.sql"
```

**Local SQLite vs production MySQL:** local dev may use
`sqlite:///./pawin_local.db`. Production must use MySQL. Verify:

```bash
ssh pawin "grep DATABASE_URL /root/backend/.env"
```

---

## 6. Admin dashboard oddities

| Symptom | Fix |
|---|---|
| Changes don't appear in public site | public pages fetch on mount — reload the public page |
| "Content updated" toast but value reverts | save failed server-side; check `journalctl` for the `POST /api/content` error |
| Users list empty | tab data may not have loaded; click **Refresh Data** |
| Upload fails | Cloudinary env vars missing or wrong; check `.env` and backend logs |
| Drag & drop does nothing | file type/size rejected — the drop zone shows a red message |
| Delete seems to do nothing | confirm dialog was cancelled, or the API returned an error toast |

---

## 7. Media / Cloudinary

```bash
ssh pawin "grep CLOUDINARY /root/backend/.env"
```

| Error | Fix |
|---|---|
| `Invalid Signature` | `CLOUDINARY_API_SECRET` wrong |
| `Unknown API key` | `CLOUDINARY_API_KEY` wrong for that cloud |
| Upload hangs / 502 | file too large or Cloudinary unreachable — check backend logs |

Uploads are limited by the admin UI (10 MB default per file input).

---

## 8. YouTube embed shows Error 153

Firewall must allow outbound HTTPS to YouTube.

```bash
ssh pawin "ufw allow out to 142.250.185.0/24 && ufw status"
```

Also confirm the URL is the clean embed form (no `?si=...`):

```bash
ssh pawin "mysql -u root -p pawin -e \"SELECT content_value FROM site_content WHERE id='promo_video_url';\""
```

Expected: `https://www.youtube.com/embed/U7g99am4tW4`
(see `docs/vps-man.md` for the full procedure).

---

## 9. Permissions and ownership

Files under the web root must be readable by nginx:

```bash
ssh pawin "chown -R pawinplc:pawinplc /home/pawinplc/htdocs/www.pawinplc.com"
ssh pawin "find /home/pawinplc/htdocs/www.pawinplc.com -type d -exec chmod 755 {} \;"
ssh pawin "find /home/pawinplc/htdocs/www.pawinplc.com -type f -exec chmod 644 {} \;"
```

`403 Forbidden` on the site is almost always wrong ownership or mode.

---

## 10. Disk full

```bash
ssh pawin "df -h /"
ssh pawin "du -sh /var/log/* | sort -h | tail"
```

Safe cleanups: rotate/truncate logs, remove old `~/pawin-*.sql` backups,
clear `journalctl`:

```bash
ssh pawin "journalctl --vacuum-time=7d"
```

Never delete files under `/root/backend/app` or the web root to free space.

---

## 11. Emergency checklist

1. `systemctl restart pawin-backend`
2. `nginx -t && systemctl reload nginx`
3. `journalctl -u pawin-backend -n 100 --no-pager`
4. `tail -n 100 /var/log/nginx/error.log`
5. `df -h` and `free -h`
6. Restore the last DB backup if data is corrupted
7. Re-deploy the last known-good commit (`./deploy.sh` + `dist/` upload)
