#!/usr/bin/env bash
set -e

SERVER="root@162.0.224.233"
BACKEND_PATH="/root/backend"

if ! command -v sshpass &>/dev/null; then
    echo "sshpass is required. Install it with:"
    echo "  sudo apt install sshpass"
    exit 1
fi

read -s -p "Enter SSH password for $SERVER: " SSHPASS
echo
export SSHPASS

if [ ! -d "$(dirname "$0")" ]; then
    echo "Run this script from the backend directory"
    exit 1
fi

echo "Uploading backend files..."
rsync -aP \
    -e "sshpass -e ssh -o StrictHostKeyChecking=accept-new" \
    --include='.env.production' \
    --exclude='.env*' \
    --exclude='pawin_local.db' \
    --exclude='__pycache__' \
    --exclude='venv' \
    --exclude='*.pyc' \
    --exclude='deploy.sh' \
    "$(dirname "$0")/" "$SERVER:$BACKEND_PATH/"

echo "Running DB migration and restarting service..."
sshpass -e ssh -o StrictHostKeyChecking=accept-new "$SERVER" bash -s << 'CMDS'
set -e
BACKEND_PATH="/root/backend"

# Copy production .env (overwrite always to ensure MySQL is used)
cp "$BACKEND_PATH/.env.production" "$BACKEND_PATH/.env"
echo "Updated .env from .env.production"

# Run DB migration (create missing tables and columns)
echo "Running DB migration..."
cd "$BACKEND_PATH"
source venv/bin/activate
set -a; source .env; set +a
python3 -c "
from app.database import engine, Base
from sqlalchemy import inspect, text
from app.models import User, Profile, Application, ContactMessage, Event, SiteContent, Moment, AuditLog, Notification

print(f'Database URL: {engine.url}')

insp = inspect(engine)
existing_tables = set(insp.get_table_names())
all_tables = set(Base.metadata.tables.keys())

# Create missing tables
missing_tables = all_tables - existing_tables
if missing_tables:
    Base.metadata.create_all(engine, tables=[Base.metadata.tables[t] for t in missing_tables])
    print(f'Created missing tables: {missing_tables}')
else:
    print('All tables already exist')

# Add missing columns for each existing table
dialect = engine.dialect
for table_name in existing_tables & all_tables:
    model_cols = {c.name: c for c in Base.metadata.tables[table_name].columns}
    db_cols = {c['name'] for c in insp.get_columns(table_name)}
    missing_cols = {name: col for name, col in model_cols.items() if name not in db_cols}
    if missing_cols:
        with engine.connect() as conn:
            for name, col in missing_cols.items():
                col_type = col.type.compile(dialect)
                nullable = 'NULL' if col.nullable else 'NOT NULL'
                default = ''
                if col.server_default is not None:
                    default = f' DEFAULT {col.server_default.arg}'
                sql = f'ALTER TABLE {table_name} ADD COLUMN {name} {col_type} {nullable}{default}'
                conn.execute(text(sql))
                print(f'  Added column {table_name}.{name} ({col_type})')
            conn.commit()
        print(f'Added {len(missing_cols)} missing column(s) to {table_name}')
"

# Seed admin user (safe — skips if already exists)
echo "Seeding admin user..."
python3 /root/backend/create_admin.py 2>&1 || true

# Register migration: users.username (unique), users.google_id (unique), nullable password, backfill
echo "Running Google OAuth + username migration..."
python3 /root/backend/migrate_auth.py 2>&1 || true

# Restart service
echo "Restarting pawin-backend service..."
systemctl restart pawin-backend
systemctl status pawin-backend --no-pager | head -8
CMDS

echo "Deploy complete!"
