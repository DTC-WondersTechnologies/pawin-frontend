# PAWIN API — Endpoint Reference

Base URL (local): `http://localhost:8000`  
Base URL (production): `https://www.pawinplc.com/api`

> **Authentication**: Protected endpoints require a `Bearer` token in the `Authorization` header.
> ```
> Authorization: Bearer <your_access_token>
> ```

---

## Auth

### `GET /`
Health check — confirms the API is running.

**Response:**
```json
{ "message": "Welcome to the PAWIN API" }
```

---

### `POST /api/auth/register`
Register a new user account.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "secret123",
  "full_name": "Jane Doe",
  "role": "member"
}
```

**Response:** `201 Created` — returns user object.

---

### `POST /api/auth/login`
Login with email and password. Returns a JWT access token.

> **Note**: This endpoint uses `application/x-www-form-urlencoded` (OAuth2 form format), not JSON.

**Form fields:**
| Field | Value |
|---|---|
| `username` | The user's email address |
| `password` | The user's password |

**Response:**
```json
{
  "access_token": "eyJhbGci...",
  "token_type": "bearer"
}
```

**Errors:**
- `401 Unauthorized` — wrong email or password

---

### `GET /api/auth/me` 🔒
Returns the currently authenticated user's profile.

**Response:**
```json
{
  "id": "uuid-here",
  "email": "user@example.com",
  "role": "member",
  "profile": {
    "full_name": "Jane Doe",
    "avatar_url": null
  }
}
```

---

## Applications (Join Modal)

### `POST /api/applications`
Submit a new join application (public — no auth required).

**Body:**
```json
{
  "full_name": "John Smith",
  "email": "john@example.com",
  "interest_type": "innovator",
  "message": "I would like to join..."
}
```

`interest_type` options: `innovator`, `investor`, `community`, `career`, `general`

---

### `GET /api/applications` 🔒 Admin only
List all applications.

---

### `PATCH /api/applications/{app_id}` 🔒 Admin only
Update the status of an application.

**Body:**
```json
{ "status": "approved" }
```

When status is set to `"approved"`, the system automatically creates or upgrades the user account with the correct role.

---

### `DELETE /api/applications/{app_id}` 🔒 Admin only
Delete an application record.

---

## Contact Messages

### `POST /api/contact`
Submit a contact form message (public — no auth required).

**Body:**
```json
{
  "full_name": "Alice",
  "email": "alice@example.com",
  "subject": "Partnership inquiry",
  "message": "Hello, I'd like to discuss..."
}
```

---

### `GET /api/contact` 🔒 Admin only
Retrieve all contact messages.

---

### `PATCH /api/contact/{msg_id}/process` 🔒 Admin only
Toggle the `processed` flag on a contact message.

**Response:**
```json
{ "ok": true, "processed": true }
```

---

### `DELETE /api/contact/{msg_id}` 🔒 Admin only
Delete a contact message.

---

## Events

### `GET /api/events`
List all published events (public — no auth required). Sorted by date descending.

**Response:**
```json
[
  {
    "id": 1,
    "title": "PAWIN Networking Mixer",
    "event_date": "2026-08-15",
    "event_time": "02:00 PM",
    "location_name": "Leticia Tower",
    "venue": "Hall CH2",
    "maps_url": "https://goo.gl/maps/...",
    "description": "...",
    "image_url": "https://res.cloudinary.com/...",
    "created_at": "2026-07-01T10:00:00"
  }
]
```

---

### `POST /api/events` 🔒 Admin only
Create a new event.

**Body:**
```json
{
  "title": "Event Title",
  "event_date": "2026-08-15",
  "event_time": "02:00 PM",
  "location_name": "Venue Name",
  "venue": "Room B",
  "maps_url": "https://goo.gl/maps/...",
  "description": "Event details...",
  "image_url": "https://cloudinary.com/..."
}
```

---

### `PUT /api/events/{event_id}` 🔒 Admin only
Update an existing event. Body is the same structure as `POST /api/events`.

---

### `DELETE /api/events/{event_id}` 🔒 Admin only
Delete an event.

---

## Site Content (Media)

### `GET /api/content`
Get all site content key-value pairs (public). Used to populate homepage images and videos.

**Response:**
```json
[
  { "id": "promo_video_url", "content_value": "https://..." },
  { "id": "innovation_1_image", "content_value": "https://..." }
]
```

---

### `POST /api/content` 🔒 Admin only
Create or update a site content entry (upsert by `id`).

**Body:**
```json
{
  "id": "innovation_1_image",
  "content_value": "https://res.cloudinary.com/..."
}
```

---

### `DELETE /api/content/{content_id}` 🔒 Admin only
Remove a site content entry.

---

## Media Upload

### `POST /api/upload` 🔒 Admin only
Upload an image or video file to Cloudinary.

**Request:** `multipart/form-data`

| Field | Type | Description |
|---|---|---|
| `file` | File | Image or video file to upload |

**Response:**
```json
{ "url": "https://res.cloudinary.com/dtrxfs1zd/image/upload/..." }
```

---

## Moments (Gallery)

### `GET /api/moments`
List all active moments/gallery items (public), ordered by `sort_order`.

---

### `GET /api/moments/all` 🔒 Admin only
List all moments including inactive ones.

---

### `POST /api/moments` 🔒 Admin only
Create a new moment.

**Body:**
```json
{
  "title": "Moment Title",
  "description": "Caption text",
  "image_url": "https://...",
  "sort_order": 1,
  "is_active": true
}
```

---

### `PUT /api/moments/{moment_id}` 🔒 Admin only
Update an existing moment.

---

### `DELETE /api/moments/{moment_id}` 🔒 Admin only
Delete a moment.

---

## Audit Logs

### `POST /api/audit`
Record an audit log entry (used internally by the frontend after admin actions).

**Body:**
```json
{
  "user_email": "admin@pawinplc.com",
  "action": "Deleted event: Networking Mixer",
  "status": "success"
}
```

`status` values: `success`, `failure`, `info`

---

### `GET /api/audit` 🔒 Admin only
Retrieve all audit log entries, sorted newest first.

---

## Users

### `GET /api/users` 🔒 Admin only
List all registered users with their profile data.
