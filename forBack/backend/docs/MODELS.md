# PAWIN Backend — Database Models

The database is managed by **SQLAlchemy** with automatic table creation on startup. Locally it uses **SQLite**, in production it uses **MySQL**.

---

## Users

**Table:** `users`

| Column | Type | Description |
|---|---|---|
| `id` | String (UUID) | Primary key, auto-generated |
| `email` | String(255) | Unique, indexed |
| `hashed_password` | String(255) | bcrypt hash |
| `role` | String(50) | `member`, `admin`, `innovator`, `investor` |
| `is_active` | Boolean | Default `true` |
| `created_at` | DateTime | Auto-set on creation |

**Relationships:** Has one `Profile` (one-to-one).

---

## Profiles

**Table:** `profiles`

| Column | Type | Description |
|---|---|---|
| `id` | String (UUID) | Primary key |
| `user_id` | String (FK → users.id) | Unique foreign key |
| `full_name` | String(255) | Display name |
| `bio` | Text | Optional biography |
| `avatar_url` | String(255) | URL to profile photo |
| `phone_number` | String(50) | Optional contact number |

---

## Applications

**Table:** `applications`

Stores join form submissions from the homepage.

| Column | Type | Description |
|---|---|---|
| `id` | Integer | Primary key |
| `full_name` | String(255) | Applicant name |
| `email` | String(255) | Applicant email |
| `interest_type` | String(100) | `innovator`, `investor`, `community`, `career`, `general` |
| `message` | Text | Optional message |
| `status` | String(50) | `pending`, `approved`, `rejected` |
| `created_at` | DateTime | Auto-set |

---

## Contact Messages

**Table:** `contact_messages`

Stores submissions from the contact form.

| Column | Type | Description |
|---|---|---|
| `id` | Integer | Primary key |
| `full_name` | String(255) | Sender name |
| `email` | String(255) | Sender email |
| `subject` | String(255) | Message subject |
| `message` | Text | Full message body |
| `processed` | Boolean | Admin toggle, default `false` |
| `created_at` | DateTime | Auto-set |

---

## Events

**Table:** `events`

Community events displayed on the website.

| Column | Type | Description |
|---|---|---|
| `id` | Integer | Primary key |
| `title` | String(255) | Event name |
| `event_date` | String(50) | Date string e.g. `2026-08-15` |
| `event_time` | String(50) | Time string e.g. `02:00 PM` |
| `location_name` | String(255) | Venue/building name |
| `venue` | String(255) | Room or hall name (optional) |
| `maps_url` | String(500) | Google Maps link (optional) |
| `description` | Text | Event details (optional) |
| `image_url` | String(500) | Cloudinary image URL (optional) |
| `created_at` | DateTime | Auto-set |

---

## Site Content

**Table:** `site_content`

Key-value store for dynamic homepage content (images, videos).

| Column | Type | Description |
|---|---|---|
| `id` | String(100) | Primary key — the content key e.g. `innovation_1_image` |
| `content_value` | Text | The URL or value |
| `updated_at` | DateTime | Auto-updated on change |

**Known content keys:**
| Key | Description |
|---|---|
| `promo_video_url` | Homepage promotional video |
| `innovation_1_image` | Featured card #1 image |
| `innovation_2_image` | Featured card #2 image |
| `innovation_3_image` | Featured card #3 image |
| `innovation_4_image` | Featured card #4 image |
| `innovation_5_image` | Featured card #5 image |
| `innovation_6_image` | Featured card #6 image |

---

## Moments

**Table:** `moments`

Gallery/highlights photos displayed on the website.

| Column | Type | Description |
|---|---|---|
| `id` | Integer | Primary key |
| `title` | String(255) | Moment/photo title |
| `description` | Text | Caption (optional) |
| `image_url` | String(500) | Cloudinary image URL |
| `sort_order` | Integer | Controls display order |
| `is_active` | Boolean | If `false`, hidden from public |
| `created_at` | DateTime | Auto-set |

---

## Audit Logs

**Table:** `audit_logs`

Tracks all admin actions for security and compliance.

| Column | Type | Description |
|---|---|---|
| `id` | Integer | Primary key |
| `user_email` | String(255) | Who performed the action |
| `action` | String(255) | What was done |
| `status` | String(50) | `success`, `failure`, `info` |
| `created_at` | DateTime | Auto-set |
