# 01 — SSH Access

Everything on production is done over SSH. This page gets you connected,
safely, from any terminal.

---

## 1. Connect

```bash
ssh root@162.0.224.233
```

You will be asked for the root password. On the **first** connection you'll see:

```
The authenticity of host '162.0.224.233' can't be established.
ED25519 key fingerprint is SHA256:...
Are you sure you want to continue connecting (yes/no)?
```

Type `yes` and press Enter. The host key is then saved in `~/.ssh/known_hosts`.

If you see `Permission denied (publickey,password)`, the server may have
password login disabled — use a key (section 3).

---

## 2. Recommended: use an SSH key

Keys remove the password prompt and are far safer.

### 2.1 Create a key (once, on your PC)

```bash
ssh-keygen -t ed25519 -C "pawin-admin"
# press Enter to accept ~/.ssh/id_ed25519
# set a passphrase if you want
```

### 2.2 Copy the public key to the server

```bash
ssh-copy-id root@162.0.224.233
```

If `ssh-copy-id` is unavailable:

```bash
cat ~/.ssh/id_ed25519.pub | ssh root@162.0.224.233 \
  "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Test it:

```bash
ssh root@162.0.224.233
```

It should log in without asking for the server password.

---

## 3. Shortcut alias (`~/.ssh/config`)

Edit `~/.ssh/config` on your own machine:

```
Host pawin
    HostName 162.0.224.233
    User root
    IdentityFile ~/.ssh/id_ed25519
    ServerAliveInterval 60
```

Then simply:

```bash
ssh pawin
```

### Passing commands without an interactive session

```bash
ssh pawin "systemctl status pawin-backend --no-pager"
ssh pawin "tail -n 50 /var/log/nginx/error.log"
```

---

## 4. Copying files

### Upload from your PC to the VPS

```bash
# single file
scp ./file.txt pawin:/root/

# whole directory
scp -r ./dist pawin:/home/pawinplc/htdocs/www.pawinplc.com/
```

### Faster for large trees — `rsync`

```bash
rsync -aP ./dist/ pawin:/home/pawinplc/htdocs/www.pawinplc.com/
```

`-a` preserves permissions/timestamps, `-P` shows progress and resumes.

### Download from the VPS

```bash
scp pawin:/root/pawin-backup.sql ./
```

---

## 5. Automated password auth (`sshpass`)

`backend/deploy.sh` uses `sshpass`, which feeds the password non‑interactively.

```bash
sudo apt install sshpass      # Debian/Ubuntu
```

Use it only for scripted deploys — prefer keys for interactive work.

---

## 6. Handy remote commands

| Task | Command |
|---|---|
| Backend status | `systemctl status pawin-backend --no-pager` |
| Restart backend | `systemctl restart pawin-backend` |
| Live backend logs | `journalctl -u pawin-backend -f` |
| Last 100 backend log lines | `journalctl -u pawin-backend -n 100 --no-pager` |
| Nginx error log | `tail -n 50 /var/log/nginx/error.log` |
| Nginx config test | `nginx -t` |
| Reload nginx | `systemctl reload nginx` |
| Disk usage | `df -h` |
| Memory | `free -h` |
| Listening ports | `ss -tlnp` |
| MySQL shell | `mysql -u root -p pawin` |
| Exit SSH | `exit` or `Ctrl+D` |

---

## 7. Safety

- Never share the root password or private key.
- Do not run `rm -rf` on paths you have not `ls`‑ed first.
- Keep a session open while making risky changes so you can inspect state.
- Take a database backup before schema or data changes (see `README.md`).
