# 📡 VPS Monitoring Script - User Manual

## 📋 Overview

**high-man.sh** is a comprehensive live monitoring dashboard for your VPS (Virtual Private Server) and local machine. It provides real-time monitoring of website status, backend health, system resources, security audits, and user information.

**Script Location:** `/home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh`

**Last Updated:** November 2026

---

## 📦 Installation

### **Option 1: Manual Installation**

```bash
# 1. Create monitoring directory
mkdir -p /root/.man/monitoring

# 2. Copy the script
cp /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh /root/.man/monitoring/

# 2. Make it executable
chmod +x /root/.man/monitoring/high-man.sh

# 3. Add to PATH (optional, for global access)
ln -s /root/.man/monitoring/high-man.sh /usr/local/bin/high-man
```

### **Option 2: Direct Execution**

```bash
# Navigate to the script directory
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level

# Run directly
./high-man.sh
```

### **Option 3: Add to PATH**

```bash
# Add to your PATH
echo 'export PATH="$HOME/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# Copy to bin directory
mkdir -p ~/bin
cp /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh ~/bin/monitor
chmod +x ~/bin/monitor
```

---

## ▶️ Usage

### **Run the Script**

```bash
# From the script directory
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level
./high-man.sh

# Or from anywhere (after PATH setup)
high-man
# OR
/root/.man/monitoring/high-man.sh
```

### **How to Exit**

- Press **Ctrl+C** to exit the script gracefully
- The script runs in an infinite loop, refreshing every 30 seconds

### **Cron Job (Automatic Monitoring)**

Add to your crontab for continuous monitoring:

```bash
crontab -e

# Add this line to run hourly:
0 * * * * /root/.man/monitoring/high-man.sh >> /root/.man/monitoring/log_$(date '+%Y%m%d').txt

# Or run every 15 minutes:
*/15 * * * * /root/.man/monitoring/high-man.sh >> /root/.man/monitoring/log_$(date '+%Y%m%d_%H%M%S').txt
```

---

## 📊 What the Script Monitors

### **1. Website Status**
- HTTP status code (200 = OK, others = issues)
- Website availability

### **2. Backend Health**
- uvicorn process status
- API responsiveness
- Backend PID

### **3. Audit Logs**
- MySQL `site_content` record count
- Backend audit API availability

### **4. VPS Resources**
- Disk usage percentage
- Memory usage percentage
- System load average

### **5. SSL Certificate**
- Expiry date for `www.pawinplc.com`
- Certificate validity

### **6. Firewall Status**
- UFW (Uncomplicated Firewall) status
- YouTube server IP range rule presence

### **7. User Information**
- Current user (whoami)
- Local IP address
- Public IP address (via curl services)
- Geolocation (city, region, country via ipinfo.io)

### **8. VPS System Information**
- OS version and kernel
- CPU information and cores
- Memory and swap usage
- Uptime
- Running processes count

### **9. Security Audit**
- MySQL accessibility and user count
- MySQL users list
- Key file permissions (.env file)
- SSH configuration check
- Common port status (22, 80, 443, 8000)

### **10. PC System Information** (when run locally)
- OS version and kernel
- CPU model name
- Memory total/used
- Disk usage
- Public IP address
- Local IP address
- Running processes count

---

## 📁 Directory Structure

### **Recommended Installation**

```bash
/root/.man/monitoring/
├── high-man.sh          # Main monitoring script (executable)
├── checksums.txt        # File integrity hashes (generated on first run)
├── user_activity.log    # Login history (generated on first run)
├── open_ports.txt     # Network services status (generated on first run)
├── processes.txt        # Running processes snapshot (generated on first run)
├── disk_history.log     # Disk usage history (generated on first run)
├── failed_logins.log    # Failed login attempts (generated on first run)
├── services.log       # Service status history (generated on first run)
├── crontab.txt        # Cron jobs configuration (generated on first run)
├── packages.txt         # Installed packages list (generated on first run)
└── disk_history.log     # Disk usage history (generated on first run)
```

### **Alternative Location**

```bash
# If placed directly in /usr/local/bin/
/usr/local/bin/high-man

# Or in home bin
~/bin/high-man
```

---

## ▶️ How It Works

### **Execution Flow**

1. **Start**: Script begins execution with `clear` screen
2. **Header**: Displays monitoring dashboard header with website/backend URLs
3. **Checks**: Runs all monitoring checks sequentially:
   - Website HTTP status
   - Backend process/API health
   - Audit log count
   - VPS resources (disk/memory/load)
   - SSL certificate expiry
   - Firewall status
   - User/IP/Geo information
   - Security audit (MySQL users, file perms, open ports)
   - PC system information (if run locally)
   - VPS system information (when run on VPS)
   - Full security and systems report

4. **Display**: Shows color-coded status indicators
5. **Sleep**: Waits 30 seconds (`CHECK_INTERVAL`)
6. **Loop**: Repeats indefinitely until Ctrl+C
7. **Exit**: Clean exit with `trap` handler

### **Live Refresh**

- Script refreshes every **30 seconds** (`CHECK_INTERVAL=30`)
- Changes in status are detected and highlighted
- Press **Ctrl+C** to exit cleanly

---

## 📋 What's Being Tracked

### **Comprehensive Monitoring Categories**

| Category | What's Tracked | Frequency |
|----------|---------------|-----------|
| **Website** | HTTP status (200/ERROR) | Every 30s |
| **Backend** | uvicorn process, API health | Every 30s |
| **Audit** | MySQL record count | Every 30s |
| **Resources** | Disk %, Memory %, Load | Every 30s |
| **SSL** | Certificate expiry date | Every 30s |
| **Firewall** | UFW status + YouTube rule | Every 30s |
| **User** | User, IP, Geo-location | Every 30s |
| **VPS System** | OS, Kernel, CPU, Memory | Every 30s |
| **Security Audit** | MySQL users, file perms, open ports | Every 30s |
| **PC Info** | OS, CPU, Memory, IP, Processes | Every 30s (when run locally) |
| **VPS System** | OS, Kernel, CPU, Memory | Every 30s (when run on VPS) |

### **Generated Log Files**

On first run, the script generates these tracking files:

| File | What It Tracks |
|------|----------------|
| `checksums.txt` | File integrity hashes (.env, my.cnf, index.html) |
| `user_activity.log` | Login history (last -n 20) |
| `open_ports.txt` | Network services status |
| `processes.txt` | Running processes snapshot |
| `disk_history.log` | Disk usage over time |
| `failed_logins.log` | Failed SSH login attempts |
| `services.log` | Service status history |
| `crontab.txt` | Scheduled tasks configuration |
| `packages.txt` | Installed packages list |

---

## ▶️ Running the Script

### **From VPS Terminal**

```bash
# Navigate to directory
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level

# Make executable (if not already)
chmod +x high-man.sh

# Run the script
./high-man.sh

# Or using full path
/root/.man/monitoring/high-man.sh
```

### **From Any Terminal (after PATH setup)**

```bash
# If added to PATH
high-man

# Or using full path
/usr/local/bin/high-man
```

### **Cron Job Setup**

```bash
crontab -e

# Add for hourly monitoring:
0 * * * * /root/.man/monitoring/high-man.sh >> /root/.man/monitoring/log_$(date '+%Y%m%d').txt

# Or every 15 minutes:
*/15 * * * * /root/.man/monitoring/high-man.sh >> /root/.man/monitoring/log_$(date '+%Y%m%d_%H%M%S').txt
```

---

## 🛠️ Customization

### **Modify Check Interval**

Edit `CHECK_INTERVAL` at the top of the script:

```bash
CHECK_INTERVAL=60  # 60 seconds (1 minute)
CHECK_INTERVAL=600  # 600 seconds (10 minutes)
CHECK_INTERVAL=120  # 120 seconds (2 minutes)
```

### **Modify Checked Services**

Edit the check functions in the script to add/remove monitoring items:

```bash
# To add a new website check:
check_new_website() {
    # Your custom check logic here
}

# To remove a check, simply comment out or delete the function call in the main loop
```

### **Modify Check Intervals Individually**

You can set different intervals for different checks by modifying the script functions.

---

## 🛠️ Troubleshooting

### **Permission Issues**

```bash
# If you get "Permission denied"
chmod +x /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh

# Or run with sudo
sudo /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh
```

### **MySQL Access Issues**

```bash
# If MySQL requires password
mysql -u root -p pawin

# Or use sudo
sudo mysql -u root pawin
```

### **curl Not Found**

```bash
# Install curl
sudo apt update
sudo apt install curl
```

### **openssl Not Found**

```bash
# Install openssl
sudo apt update
sudo apt install openssl
```

### **Script Won't Run**

```bash
# Make executable
chmod +x /path/to/high-man.sh

# Check shebang
head -1 /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh
# Should be: #!/bin/bash
```

### **Script Exits Immediately**

```bash
# Ensure you're not in a restricted environment
# Check if Ctrl+C works
# Try running in a regular terminal, not a restricted one
```

---

## 🛡️ Security Considerations

### **What the Script Accesses**

- **Website**: `https://www.pawinplc.com` (public)
- **Backend**: `http://localhost:8000` (local)
- **MySQL**: Requires root access (`mysql -u root pawin`)
- **SSL Certificate**: Public domain `www.pawinplc.com`
- **Firewall**: UFW status (`ufw status`)
- **Geo-location**: `ipinfo.io` API (may require internet)
- **Public IP**: `ifconfig.me`, `api.ipify.org`, `ident.me`

### **Privacy Considerations**

- The script logs local system information
- Public IP and geolocation are fetched from third-party APIs
- No personal user data is collected beyond what's publicly available
- Consider privacy implications when running on shared systems

---

## 📋 Quick Reference Commands

```bash
# Install and setup
mkdir -p /root/.man/monitoring
cp /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh /root/.man/monitoring/
chmod +x /root/.man/monitoring/high-man.sh

# Run the script
/root/.man/monitoring/high-man.sh

# Or with PATH
high-man

# View current crontab
crontab -e

# Add cron job for hourly monitoring
0 * * * * /root/.man/monitoring/high-man.sh >> /root/.man/monitoring/log_$(date '+%Y%m%d').txt

# View generated log files
ls -la /root/.man/monitoring/

# View a specific log
cat /root/.man/monitoring/user_activity.log
```

---

## 📞 Need Help?

If you encounter issues:

1. **Check script permissions**: `chmod +x /path/to/high-man.sh`
2. **Verify MySQL access**: `mysql -u root pawin -e "SELECT 1;"`
3. **Verify curl works**: `curl -s https://ifconfig.me`
4. **Verify openssl works**: `echo | openssl s_client -connect www.pawinplc.com:443`
5. **Verify ufw is installed**: `which ufw` or `sudo apt install ufw`

---

## 📞 Contact & Support

For issues or enhancements:

- **Script Location**: `/home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/high-man.sh`
- **Documentation**: `/home/mrdino/Desktop/DTC/Pawin/pawin-frontend/docs/low-level/monitor-manual.md`
- **Repository**: N/A (self-contained script)

**Last Updated:** November 2026

---

*This manual last updated: November 10, 2026*

*Script compatible with: Bash 5.0+, Termux, Ubuntu 22.04+, Debian 12+, other Linux distributions with bash*

---

*Generated: November 10, 2026*

---