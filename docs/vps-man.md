# 📡 VPS Access & YouTube Firewall Configuration

This document provides instructions for accessing the production VPS via SSH and configuring the firewall to allow YouTube embeds.

---

## 🔑 SSH Access to VPS

### **Connection Command**

```bash
ssh root@162.0.224.233
```

**Or with a specific user:**

```bash
ssh mrdino@162.0.224.233
```

### **First-Time Connection**

When connecting for the first time, you'll be prompted to accept the host key:

```
The authenticity of host '162.0.224.233' can't be established.
ED25519 key fingerprint is SHA256:...
Are you sure you want to continue connecting (yes/no)?
```

Type `yes` and press Enter.

---

## 🛡️ Allow YouTube Server Address (Firewall)

### **Problem**

YouTube embeds fail in production with Error 153 because the VPS firewall blocks outbound connections to YouTube's IP ranges.

### **Solution**

Allow outbound traffic to YouTube's server IP range.

### **Command 1: Using UFW (Recommended)**

```bash
sudo ufw allow out to 142.250.185.0/24
```

**Check UFW status:**

```bash
sudo ufw status
```

**Enable UFW if disabled:**

```bash
sudo ufw enable
```

### **Command 2: Using iptables (Alternative)**

```bash
sudo iptables -A OUTPUT -d 142.250.185.0/24 -p tcp --dport 443 -j ACCEPT
```

### **Command 3: Allow All YouTube Domains (Simpler)**

```bash
sudo ufw allow out to youtube.com
```

---

## 🎯 Complete VPS Setup Sequence

Run these commands **in order** on your VPS:

```bash
# 1. Update package lists
sudo apt update

# 2. Install UFW if not installed
sudo apt install ufw

# 3. Enable UFW
sudo ufw enable

# 4. Allow YouTube server IP range
sudo ufw allow out to 142.250.185.0/24

# 5. Verify the rule
sudo ufw status

# 6. Restart your Node.js application
pm2 restart pawin

# 7. Clear browser cache and test
```

---

## 📊 YouTube Firewall Rules Explanation

| Rule | Purpose | IP Range |
|------|---------|----------|
| `142.250.185.0/24` | YouTube main servers (HTTPS) | Allows port 443 outbound |
| `youtube.com` | Domain-based allowlist | Easier to manage, DNS-resolved |
| `google.com` | Related Google services | May be needed for full functionality |

---

## 🧪 Testing the Fix

### **1. Verify Firewall Rule**

```bash
sudo ufw status numbered
```

Look for the rule number that allows outbound to `142.250.185.0/24`.

### **2. Test YouTube Access**

On the VPS, test connectivity:

```bash
curl -I https://www.youtube.com
```

Should return HTTP 200 or a valid response.

### **3. Test YouTube Embed**

Visit your production site:

```
https://www.pawinplc.com
```

The "Experience the Impact" section should now load the YouTube video without Error 153.

---

## 📋 Troubleshooting

### **If `ufw` command not found:**

```bash
sudo apt update
sudo apt install ufw
sudo ufw enable
```

### **If YouTube still blocked:**

```bash
# Alternative: Allow all outbound HTTPS
sudo ufw allow out to 443

# Or allow all outbound (not recommended for security)
# sudo ufw allow out from any to any
```

### **If still not working:**

1. Verify YouTube Studio has "Allow embedding" enabled
2. Use clean URL: `https://www.youtube.com/embed/U7g99am4tW4` (without `?si=...`)
3. Restart your application: `pm2 restart pawin`
4. Contact your VPS hosting support
```

## 📋 Database: Set YouTube URL (Fix Error 153)

### **Problem**

Error 153 "Video player config error" occurs because the `?si=...` tracking parameter in the YouTube URL expires or becomes invalid in production.

### **Solution**

Remove the `?si=...` parameter and use the clean embed URL.

### **SQL Command (run on VPS - MySQL):**

```bash
mysql -u root pawin -e "UPDATE site_content SET content_value = 'https://www.youtube.com/embed/U7g99am4tW4' WHERE id = 'promo_video_url';"
```

**Or via Admin Dashboard (recommended):**

1. Go to `http://YOUR_VPS_IP:8000/admin`
2. Navigate to **Media** → **Homepage Video**
3. Paste: `https://www.youtube.com/embed/U7g99am4tW4` (without `?si=...`)
4. Save - the system automatically updates the database

### **Verify the Update**

```bash
mysql -u root pawin -e "SELECT * FROM site_content WHERE id = 'promo_video_url';"
```

Should return:
```
+-----------------+-----------------------------------------------+
| id              | content_value                                 |
+-----------------+-----------------------------------------------+
| promo_video_url | https://www.youtube.com/embed/U7g99am4tW4     |
+-----------------+-----------------------------------------------+
```

---

## 🔄 Restart VPS Backend

After updating the database URL, restart the backend to pick up the change:

### **Method 1: Using systemctl (recommended)**

```bash
systemctl restart pawin-backend
```

### **Method 2: Using pm2 (if installed)**

```bash
pm2 restart pawin
```

### **Method 3: Manual restart (most reliable)**

```bash
# 1. Find the uvicorn PID
ps aux | grep uvicorn | grep -v grep

# 2. Kill the process
kill -9 PID_NUMBER

# 2. Restart in background
cd /home/mrdino/Desktop/DTC/Pawin/backend
source venv/bin/activate
nohup python3 -m uvicorn app.main:app --port 8000 > /tmp/pawin-backend.log 2>&1 &

# 3. Verify it's running
ps aux | grep uvicorn | grep -v grep
curl http://localhost:8000/
```

---

## 🧪 Testing the Fix

### **1. Verify Database Update**

```bash
sudo -u postgres psql -d pawin -c "SELECT * FROM site_content WHERE id = 'promo_video_url';"
```

Should return the clean URL without `?si=...`.

### **2. Test YouTube Access**

On the VPS:

```bash
curl -I https://www.youtube.com/embed/U7g99am4tW4
```

Should return HTTP 200.

### **3. Visit Production Site**

```
https://www.pawinplc.com
```

The "Experience the Impact" section should now load the YouTube video without Error 153.

---

## 📋 Full Checklist (After Firewall + Database + Restart)

| Step | Status |
|------|--------|
| **1. ✅** Firewall: `sudo ufw allow out to 142.250.185.0/24` | Done |
| **2. ✅** YouTube Embedding: Enabled in YouTube Studio | Done |
| **3. ✅** Database: URL set to `https://www.youtube.com/embed/U7g99am4tW4` | Run SQL above |
| **4. ⏳** Backend: Restart application | Run restart commands above |
| **5. ⏳** Clear cache: Browser + VPS cache | Not done |
| **6. ⏳** Test: Visit `https://www.pawinplc.com` | Not done |

---

## 📝 Notes

- The URL `https://www.youtube.com/embed/U7g99am4tW4` (without `?si=...`) fixes Error 153
- The IP range `142.250.185.0/24` is YouTube's current range - may change periodically
- This rule only allows **outbound** traffic - users can still watch YouTube
- For production, also consider adding your domain to YouTube Studio → Embedding restrictions
- After restarting, wait 2-3 minutes for the change to propagate

---

## 📝 Notes

- The IP range `142.250.185.0/24` is YouTube's current IP range - it may change periodically
- You can check current YouTube IP ranges via [Google's ASN information](https://developers.google.com/resources/content)
- This rule only allows **outbound** traffic - users can still watch YouTube, and the embed will load on your site
- For production, consider also adding your domain to YouTube Studio → Embedding restrictions (though not always necessary if firewall is open)

---
*Last updated: November 2026*
*VPS IP: 162.0.224.233*