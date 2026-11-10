# PAWIN — Operations Manual

Practical, copy‑paste guide for operators of the PAWIN platform
(`https://www.pawinplc.com`).

| Document | What it covers |
|---|---|
| [01 — SSH Access](01-ssh-access.md) | Connecting to the VPS, keys, `~/.ssh/config`, common remote commands |
| [02 — Deployment](02-deployment.md) | Deploying backend and frontend, restarting services, verifying |
| [03 — Admin Guide: Users](03-admin-users.md) | Creating, editing and deleting user accounts in the admin dashboard |
| [04 — Troubleshooting](04-troubleshooting.md) | Service logs, database checks, permission errors, FAQ |

Related docs already in the repo:

- `docs/ARCHITECTURE.md` — system design and full API reference
- `docs/vps-man.md` — VPS access + YouTube firewall notes
- `docs/site-manual.md` — end‑user and administrator feature manual
- `docs/low-level/monitor-manual.md` — live monitoring dashboard (`high-man.sh`)

---

## Production at a glance

| Item | Value |
|---|---|
| VPS IP | `162.0.224.233` |
| SSH user | `root` |
| Backend directory | `/root/backend` |
| Backend service | `pawin-backend` (systemd) |
| Backend bind | `127.0.0.1:8000` (uvicorn) |
| Public API | `https://www.pawinplc.com/api` (nginx proxy) |
| Frontend web root | `/home/pawinplc/htdocs/www.pawinplc.com` |
| Database | MySQL, database name `pawin` |
| Media hosting | Cloudinary |
| Staging domain | `www.pawinplc.com`, `www1.pawinplc.com` |

> If the web root differs on your server, confirm with:
> ```bash
> grep -R "^ *root " /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null
> ```

---

## Golden rules

1. **Back up before touching the database.**
   ```bash
   mysqldump -u root -p pawin > ~/pawin-$(date +%F-%H%M).sql
   ```
2. **Never edit files directly on the server** — deploy from the repo so the source of truth stays in sync.
3. **Restart after backend changes** — Python code is loaded at process start.
4. **Rebuild after frontend changes** — the browser only receives files from `dist/`.
5. **Check** `systemctl status pawin-backend` **after every restart.**
