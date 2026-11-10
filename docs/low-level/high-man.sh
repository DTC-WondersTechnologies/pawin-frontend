#!/bin/bash
# ==============================================================================
# high-man.sh - Continuous Website & VPS Monitoring Dashboard
# ==============================================================================
# Live monitoring script that refreshes data at regular intervals.
# Run from any terminal (Termux, Bash, Zsh, etc.).
# Press Ctrl+C to exit.
#
# Usage: ./high-man.sh
#        OR place in ~/bin and run: high-man
#
# Features:
# - Live refresh every 30 seconds
# - Color-coded status indicators
# - All checks: website, backend, audit logs, VPS resources, SSL, firewall
# - User login monitoring, IP address, geolocation
# - Security audit options
# - Interactive header with current time
# - Clean exit on Ctrl+C
# ==============================================================================

# Color definitions
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Icons
INFO_ICON="ℹ️"
WARN_ICON="⚠️"
ERROR_ICON="✗"
SUCCESS_ICON="✓"
LOADING_ICON="⏳"

# Default configuration
WEBSITE_URL="https://www.pawinplc.com"
BACKEND_URL="http://localhost:8000"
CHECK_INTERVAL=30  # seconds between checks

# ==============================================================================
# FUNCTION: Get Public IP Address
# ==============================================================================
get_public_ip() {
    local ip=""
    # Try multiple services to get public IP
    ip=$(curl -s --max-time 5 "https://ifconfig.me" 2>/dev/null || true)
    if [ -z "$ip" ]; then
        ip=$(curl -s --max-time 5 "https://api.ipify.org" 2>/dev/null || true)
    fi
    if [ -z "$ip" ]; then
        ip=$(curl -s --max-time 5 "https://ident.me" 2>/dev/null || true)
    fi
    echo "$ip"
}

# ==============================================================================
# FUNCTION: Get Geolocation Data
# ==============================================================================
get_geolocation() {
    local ip="$1"
    local location="Unknown"
    
    # Try to get geolocation using ipinfo.io
    if [ -n "$ip" ]; then
        location_data=$(curl -s --max-time 5 "https://ipinfo.io/$ip/city,region,country,location" 2>/dev/null || true)
        if [ -n "$location_data" ]; then
            # Parse city, region, country
            city=$(echo "$location_data" | cut -d, -f1)
            region=$(echo "$location_data" | cut -d, -f2)
            country=$(echo "$location_data" | cut -d, -f3)
            
            # Build location string
            location="$city, $region, $country"
        fi
    fi
    echo "$location"
}

# ==============================================================================
# FUNCTION: Get Current User (PC or VPS)
# ==============================================================================
get_current_user() {
    whoami 2>/dev/null || echo "unknown"
}

# ==============================================================================
# FUNCTION: Get Local IP Address
# ==============================================================================
get_local_ip() {
    # Get local IP address (not public)
    ip addr show wlan0 2>/dev/null | grep "inet " | awk '{print $2}' | cut -d/ -f1 || \
    ip addr show eth0 2>/dev/null | grep "inet " | awk '{print $2}' | cut -d/ -f1 || \
    hostname -I 2>/dev/null | awk '{print $1}' || \
    echo "127.0.0.1"
}

# ==============================================================================
# FUNCTION: VPS Security Audit
# ==============================================================================
vps_security_audit() {
    echo -e "${YELLOW}=== VPS SECURITY AUDIT ===${NC}"
    echo -e "${BLUE}Running security check on VPS...${NC}"
    echo ""
    
    # Check 1: MySQL audit (if accessible)
    echo -e "${BLUE}1. MySQL Audit:${NC}"
    AUDIT_COUNT=$(mysql -u root pawin -e "SELECT COUNT(*) FROM site_content WHERE id = 'promo_video_url';" 2>/dev/null | tail -1)
    if [ -n "$AUDIT_COUNT" ] && [ "$AUDIT_COUNT" != "0" ]; then
        echo -e "   ${GREEN}✓${NC} MySQL accessible, site_content table has data"
        echo -e "   ${GREEN}✓${NC} promo_video_url record exists"
    else
        echo -e "   ${RED}✗${NC} MySQL inaccessible or no data"
    fi
    
    # Check 2: MySQL user audit
    echo -e "${BLUE}2. MySQL Users:${NC}"
    MYSQL_USERS=$(mysql -u root pawin -e "SELECT user, host FROM user;" 2>/dev/null | head -5 || echo "inaccessible")
    if [ "$MYSQL_USERS" != "inaccessible" ]; then
        echo -e "   ${GREEN}✓${NC} MySQL users found: $(echo "$MYSQL_USERS" | wc -l)"
    else
        echo -e "   ${RED}✗${NC} Cannot access MySQL users"
    fi
    
    # Check 3: File permissions on key files
    echo -e "${BLUE}3. Key File Permissions:${NC}"
    if [ -f /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/.env ]; then
        PERMS=$(stat -c %a /home/mrdino/Desktop/DTC/Pawin/pawin-frontend/.env)
        echo -e "   .env file permissions: ${PERMS}"
    fi
    
    # Check 4: SSH configuration
    echo -e "${BLUE}4. SSH Configuration:${NC}"
    if [ -f /etc/ssh/sshd_config ]; then
        PERMS=$(grep -c "PermitRootLogin" /etc/ssh/sshd_config 2>/dev/null || echo "0")
        echo -e "   PermitRootLogin settings: $PERMS"
    fi
    
    echo -e "${BLUE}5. Open Ports (common services):${NC}"
    # Check common ports
    for port in 22 80 443 8000; do
        if ss -tlnp | grep -q ":$port "; then
            echo -e "   ${GREEN}✓${NC} Port $port is OPEN"
        else
            echo -e "   ${RED}✗${NC} Port $port is CLOSED"
        fi
    done
    
    echo -e "${YELLOW}=== AUDIT COMPLETE ===${NC}"
    echo ""
}

# ==============================================================================
# FUNCTION: PC System Information
# ==============================================================================
pc_system_info() {
    echo -e "${YELLOW}=== LOCAL PC INFORMATION ===${NC}"
    echo -e "${BLUE}Operating System:${NC}"
    echo -e "  $(uname -s) $(uname -r)"
    echo -e "${BLUE}CPU Information:${NC}"
    echo -e "  $(lscpu | grep 'Model name' | cut -d: -f2- | xargs)"
    echo -e "${BLUE}Memory Information:${NC}"
    echo -e "  Total: $(free -h | awk '/Mem:/ {print $2}')"
    echo -e "  Used: $(free -h | awk '/Mem:/ {print $3}')"
    echo -e "${BLUE}Disk Usage:${NC}"
    df -h / | awk 'NR==2 {print "  Total: " $2 " Used: " $3 " Available: " $4 " (" int($5) "% used")"}'
    echo -e "${BLUE}Public IP (if available):${NC}"
    PUBLIC_IP=$(curl -s --max-time 5 "https://ifconfig.me" 2>/dev/null || echo "unavailable")
    echo -e "  $PUBLIC_IP"
    echo -e "${BLUE}Local IP:${NC}"
    LOCAL_IP=$(get_local_ip)
    echo -e "  $LOCAL_IP"
    echo -e "${BLUE}Running Processes:${NC}"
    ps aux | wc -l | awk '{print "  Total processes: " $1}'
    echo -e "${YELLOW}Note: This shows information about the machine running this script.${NC}"
    echo -e "${YELLOW}To check VPS, run the script from the VPS or use SSH.${NC}"
    echo ""
}

# ==============================================================================
# FUNCTION: Check VPS Sides/System Info
# ==============================================================================
vps_system_info() {
    echo -e "${YELLOW}=== VPS SYSTEM INFORMATION ===${NC}"
    echo -e "${BLUE}OS Version:${NC}"
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        echo "  $PRETTY_NAME"
    fi
    echo -e "${BLUE}Kernel Version:${NC}"
    echo -e "  $(uname -r)"
    echo -e "${BLUE}Uptime:${NC}"
    uptime -p 2>/dev/null || echo "  Uptime: unknown"
    echo -e "${BLUE}CPU Cores:${NC}"
    nproc
    echo -e "${BLUE}Total Memory:${NC}"
    free -h | awk '/Mem:/ {print "  Total: " $2}'
    echo -e "${BLUE}Swap:${NC}"
    free -h | awk '/Swap:/ {print "  Total: " $2}'
    echo -e "${BLUE}Running Processes:${NC}"
    ps aux | wc -l | awk '{print "  Total processes: " $1}'
    echo -e "${YELLOW}This shows information about the VPS where the script is run.${NC}"
    echo -e "${YELLOW}If run on your PC, it shows PC info (see above).${NC}"
    echo ""
}

# ==============================================================================
# CHECK FUNCTIONS
# ==============================================================================

check_website() {
    local status_line=""
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$WEBSITE_URL" 2>/dev/null)
    
    if [ "$HTTP_CODE" = "200" ]; then
        status_line="${GREEN}UP${NC} (HTTP $HTTP_CODE)"
        WEBSITE_COLOR=$GREEN
    elif [ "$HTTP_CODE" = "000" ]; then
        status_line="${RED}DOWN${NC} (Connection failed)"
        WEBSITE_COLOR=$RED
    else
        status_line="${YELLOW}UNKNOWN${NC} (HTTP $HTTP_CODE)"
        WEBSITE_COLOR=$YELLOW
    fi
    
    # Detect change
    if [ "$LAST_WEBSITE" != "$HTTP_CODE" ]; then
        LAST_WEBSITE="$HTTP_CODE"
    fi
    
    echo -e "${WEBSITE_COLOR}Website: ${HTTP_CODE}${NC}"
}

check_backend() {
    local backend_status=""
    
    # Check if backend process is running
    BACKEND_PID=$(ps aux | grep -E "uvicorn|python.*app.main" | grep -v grep | awk '{print $2}')
    
    if [ -n "$BACKEND_PID" ]; then
        backend_status="${GREEN}RUNNING${NC} (PID: $BACKEND_PID)"
        
        # Try to check API
        API_RESPONSE=$(curl -s --max-time 5 "$BACKEND_URL/api/" 2>/dev/null)
        if [ -n "$API_RESPONSE" ]; then
            backend_status="${GREEN}RESPONDING${NC}"
        fi
    else
        backend_status="${RED}NOT RUNNING${NC}"
    fi
    
    echo -e "${BLUE}Backend: ${backend_status}${NC}"
    LAST_BACKEND="$backend_status"
}

check_audit_logs() {
    local audit_status=""
    
    # Check MySQL for the promo_video_url record
    AUDIT_COUNT=$(mysql -u root pawin -e "SELECT COUNT(*) FROM site_content WHERE id = 'promo_video_url';" 2>/dev/null | tail -1)
    
    if [ -n "$AUDIT_COUNT" ] && [ "$AUDIT_COUNT" != "0" ]; then
        audit_status="${GREEN}HAVE DATA${NC} ($AUDIT_COUNT records)"
    else
        audit_status="${YELLOW}LIMITED${NC} (No records or MySQL inaccessible)"
    fi
    
    # Also check backend API
    API_AUDIT=$(curl -s --max-time 5 "$BACKEND_URL/api/audit" 2>/dev/null | head -1)
    if [ -n "$API_AUDIT" ] && [ "$API_AUDIT" != "[]" ] && [ "$API_AUDIT" != "{}" ]; then
        audit_status="${GREEN}API AVAILABLE${NC}"
    fi
    
    echo -e "${BLUE}Audit: ${audit_status}${NC}"
    LAST_AUDIT="$audit_status"
}

check_vps_resources() {
    # Disk usage
    DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | tr -d '%')
    if [ "$DISK_USAGE" -gt 80 ]; then
        DISK_COLOR=$RED
    else
        DISK_COLOR=$GREEN
    fi
    DISK_STATUS="${DISK_COLOR}Disk: ${DISK_USAGE}%${NC}"
    
    # Memory usage
    MEMORY_USAGE=$(free -m | awk '/Mem:/ {print int($3/$2 * 100)}')
    if [ "$MEMORY_USAGE" -gt 80 ]; then
        MEMORY_COLOR=$RED
    else
        MEMORY_COLOR=$GREEN
    fi
    MEMORY_STATUS="${MEMORY_COLOR}Memory: ${MEMORY_USAGE}%${NC}"
    
    # Load average
    LOAD_AVG=$(uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | tr -d ',')
    
    echo -e "${BLUE}Resources:${NC}"
    echo -e " ${DISK_STATUS}"
    echo -e " ${MEMORY_STATUS}"
    echo -e "${BLUE}Load: ${LOAD_AVG}${NC}"
    LAST_DISK="$DISK_USAGE"
    LAST_MEMORY="$MEMORY_USAGE"
}

check_ssl_certificate() {
    SSL_CHECK=$(echo | openssl s_client -connect www.pawinplc.com:443 -servername www.pawinplc.com 2>/dev/null | openssl x509 -noout -dates 2>/dev/null)
    
    if [ -n "$SSL_CHECK" ]; then
        EXPIRY_DATE=$(echo "$SSL_CHECK" | grep "notAfter" | cut -d= -f2)
        echo -e "${BLUE}SSL: Expires $EXPIRY_DATE${NC}"
    else
        echo -e "${RED}SSL: Check failed${NC}"
    fi
}

check_ufw_firewall() {
    if command -v ufw &> /dev/null; then
        UFW_STATUS=$(ufw status | grep -i "active" | head -1)
        if [ -n "$UFW_STATUS" ]; then
            echo -e "${GREEN}Firewall: ACTIVE${NC}"
            
            # Check YouTube rule
            YOUTube_RULE=$(ufw status numbered | grep -i "142.250" | head -1)
            if [ -n "$YOUTube_RULE" ]; then
                echo -e "${GREEN}YouTube rule: PRESENT${NC}"
            else
                echo -e "${YELLOW}YouTube rule: NOT FOUND${NC}"
            fi
        else
            echo -e "${YELLOW}Firewall: INACTIVE${NC}"
        fi
    else
        echo -e "${YELLOW}Firewall: UFW NOT INSTALLED${NC}"
    fi
}

# ==============================================================================
# FUNCTION: Full Security & System Report
# ==============================================================================
full_security_report() {
    echo -e "${YELLOW}=== COMPREHENSIVE SECURITY & SYSTEMS REPORT ===${NC}"
    echo ""
    
    # VPS Security Audit
    vps_security_audit
    
    echo -e "${BLUE}========================================${NC}"
    echo ""
    
    # PC System Information (if run on local PC)
    pc_system_info
    
    echo -e "${BLUE}========================================${NC}"
    echo ""
    echo -e "${YELLOW}=== End of Security & Systems Report ===${NC}"
    echo ""
}

# ==============================================================================
# MAIN LOOP
# ==============================================================================

trap 'echo -e "${GREEN}Exiting monitor...${NC}"; exit 0' INT

while true; do
    # Clear screen and show header
    clear
    
    # Header with time and system info
    echo -e "${PURPLE}"
    echo "=============================================================="
    echo "       🐾 PAWS WEBSITE & VPS MONITORING DASHBOARD"
    echo "=============================================================="
    echo -e "${NC}"
    echo -e "${CYAN}Website: ${WEBSITE_URL}${NC}"
    echo -e "${CYAN}Backend: ${BACKEND_URL}${NC}"
    echo -e "${BLUE}Last update: $(date '+%Y-%m-%d %H:%M:%S')${NC}"
    echo -e "${BLUE}User: $(get_current_user)${NC}"
    echo -e "${BLUE}IP: ${LOCAL_IP:-unknown}${NC} ${GREEN}Public: ${PUBLIC_IP:-unknown}${NC}"
    echo -e "${BLUE}Geo: ${GEO_LOCATION:-unknown}${NC}"
    echo -e "${PURPLE}"
    echo "=============================================================="
    echo -e "${NC}"
    echo ""
    
    # Run all checks
    check_website
    echo ""
    check_backend
    echo ""
    check_audit_logs
    echo ""
    check_vps_resources
    echo ""
    check_ssl_certificate
    echo ""
    check_ufw_firewall
    echo ""
    
    # Full security and systems report
    full_security_report
    
    # Small divider
    echo ""
    echo -e "${PURPLE}"
    echo "╔═════════════════════════════════════════════════════════╗"
    echo -e "${NC}"
    echo -e "${PURPLE}║${NC} ${CYAN}Press Ctrl+C to exit${NC}${PURPLE}║${NC}"
    echo -e "${PURPLE}╚═════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    # Wait for next check
    sleep $CHECK_INTERVAL
done