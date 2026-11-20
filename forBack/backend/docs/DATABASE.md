# Database Configuration

## Production (VPS)
- **Engine**: MySQL 8.0
- **Host**: 127.0.0.1
- **Port**: 3306
- **Database**: pawin-homepage-db
- **User**: pawinplc
- **Password**: gODVgg8O1tlNe47TM7H7
- **URL**: `mysql+pymysql://pawinplc:gODVgg8O1tlNe47TM7H7@127.0.0.1:3306/pawin-homepage-db`

## Local Development
- **Engine**: MySQL 8.0
- **Host**: 127.0.0.1
- **Port**: 3306
- **Database**: pawin_local
- **User**: pawin_user
- **Password**: pawin_pass
- **URL**: `mysql+pymysql://pawin_user:pawin_pass@127.0.0.1:3306/pawin_local`

> **Root credentials**: root / password

## Admin Access

| Environment | Email | Password |
|------------|-------|----------|
| Both | admindtc@pawinplc.com | admin123 |

Run `python3 create_admin.py` to seed the admin user (safe to re-run — skips if exists).
