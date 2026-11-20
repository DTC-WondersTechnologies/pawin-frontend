# PAWIN Backend — Developer Documentation

> FastAPI backend powering the PAWIN PLC platform at [pawinplc.com](https://www.pawinplc.com)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Running Locally](#running-locally)
4. [Environment Variables](#environment-variables)
5. [API Reference](#api-reference)
6. [Database Models](#database-models)
7. [Authentication](#authentication)
8. [Deployment to VPS](#deployment-to-vps)
9. [Admin Account Setup](#admin-account-setup)

---

## Project Overview

The PAWIN backend is a **FastAPI** REST API that manages:
- User accounts & JWT authentication
- Join/application form submissions
- Contact form messages
- Events management
- Cloudinary media uploads
- Audit log tracking
- Site content (homepage video/images)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI (Python) |
| ORM | SQLAlchemy |
| Local DB | SQLite |
| Production DB | MySQL (via CloudPanel) |
| Auth | JWT (`python-jose`) |
| Media Uploads | Cloudinary |
| Server | Uvicorn |

---

## Running Locally

### 1. Prerequisites
- Python 3.10+
- `pip`

### 2. Create and activate a virtual environment

```bash
cd /home/mrdino/Desktop/DTC/Pawin/backend

python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure the environment

The `.env` file is already present. Confirm it has SQLite configured for local development:

```env
DATABASE_URL=sqlite:///./pawin_local.db
```

> For production, comment out the SQLite line and uncomment the MySQL line.

### 5. Start the development server

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be live at:
- **Base URL**: `http://localhost:8000`
- **Interactive Docs (Swagger UI)**: `http://localhost:8000/docs`
- **OpenAPI schema (ReDoc)**: `http://localhost:8000/redoc`

---

## Environment Variables

All environment variables live in the `.env` file at the backend root.

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | SQLAlchemy DB connection string | `sqlite:///./pawin_local.db` or `mysql+pymysql://user:pass@host/db` |
| `SECRET_KEY` | JWT signing secret (keep private!) | `09d25e094faa...` |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT token lifetime in minutes | `30` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name | `dtrxfs1zd` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `513556268...` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `VWtiuH...` |

---

## API Reference

See [API_REFERENCE.md](./API_REFERENCE.md) for a full endpoint-by-endpoint reference.

---

## Database Models

See [MODELS.md](./MODELS.md) for detailed schema definitions.

---

## Authentication

See [AUTH.md](./AUTH.md) for token flow and how to authenticate requests.

---

## Deployment to VPS

### Upload changed backend files

After editing a backend file locally, upload it to the server using `scp`:

```bash
# Upload a single modified file (e.g. main.py)
scp /home/mrdino/Desktop/DTC/Pawin/backend/app/main.py root@162.0.224.233:/root/backend/app/main.py
```

### Restart the backend service

Once the file is uploaded, restart the FastAPI service on the server:

```bash
ssh root@162.0.224.233
systemctl restart pawin-backend
```

### Check service status

```bash
systemctl status pawin-backend
```

### View live logs

```bash
journalctl -u pawin-backend -f
```

---

## Admin Account Setup

Run the admin creation script once on the server:

```bash
ssh root@162.0.224.233
cd /root/backend
source venv/bin/activate
python create_admin.py
```

Default credentials: `admindtc@pawinplc.com` / `admin123`

> Change the password immediately after first login via the admin portal.
