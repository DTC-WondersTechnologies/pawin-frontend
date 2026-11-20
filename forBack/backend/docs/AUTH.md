# PAWIN Backend — Authentication Guide

The PAWIN API uses **JWT (JSON Web Token)** bearer token authentication.

---

## How It Works

```
1. Client sends email + password to POST /api/auth/login
2. Server validates credentials against the database
3. Server returns a signed JWT access token
4. Client stores token (in localStorage) 
5. Client sends token in every protected request via Authorization header
6. Server decodes & validates the token on each protected route
```

---

## Login Flow

### Step 1 — POST to `/api/auth/login`

> **Important**: This endpoint uses `application/x-www-form-urlencoded`, NOT `application/json`.
> The field name for email is `username` (OAuth2 standard).

**cURL example:**
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -d "username=admindtc@pawinplc.com&password=admin123"
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

### Step 2 — Use the token on protected routes

```bash
curl -H "Authorization: Bearer eyJhbGci..." \
  http://localhost:8000/api/auth/me
```

---

## Token Details

| Property | Value |
|---|---|
| Algorithm | `HS256` |
| Expiry | 30 minutes (configurable via `ACCESS_TOKEN_EXPIRE_MINUTES` in `.env`) |
| Claims | `sub` (email), `role`, `exp` |

---

## User Roles

| Role | Access Level |
|---|---|
| `member` | Authenticated public user |
| `innovator` | Approved innovator applicant |
| `investor` | Approved investor applicant |
| `admin` | Full dashboard access |

---

## Admin Account Setup

To create the initial admin account on the server:

```bash
cd /root/backend
source venv/bin/activate
python create_admin.py
```

This script automatically provisions the default administrator account:

### Default Admin Credentials

| Field | Value |
|---|---|
| **Email** | `admindtc@pawinplc.com` |
| **Password** | `admin123` |

> ⚠️ **SECURITY WARNING:** Change this default password immediately upon your first login via the admin portal (`/#/admin-login`).

---

## Frontend Integration

The frontend (`src/services/api.ts`) handles auth via:
- Storing the JWT in `localStorage` under the key `auth_token`
- Attaching `Authorization: Bearer <token>` to every API request automatically
- Dispatching a custom `authChange` browser event after login/logout so the navbar profile updates in real-time
