# PAWIN Platform — Architecture

## Overview

PAWIN is a full-stack web platform connecting innovators, investors, and a global community. The platform features a public-facing homepage, user authentication, an admin dashboard for content management, and a FastAPI backend with MySQL/SQLite storage.

**Domain:** https://pawinplc.com  
**Server:** 162.0.224.233 (CloudPanel, nginx → systemd → FastAPI)  
**Stack:** React 19 + TypeScript + Vite (frontend) | Python FastAPI + SQLAlchemy (backend)

---

## High-Level Architecture

```
Browser → Cloudflare/CloudPanel → nginx (port 80/443)
                                      │
                                      ├── /api/* → proxy_pass → localhost:8000 (FastAPI)
                                      │
                                      └── /* → serve static files from /root/frontend/dist/
```

- **Frontend** (React SPA) served as static files via nginx
- **Backend** (FastAPI) runs behind systemd service `pawin-backend`, bound to port 8000
- **Media** uploaded to Cloudinary, stored as URLs in DB
- **Database** MySQL on production (CloudPanel), SQLite locally

---

## Directory Layout

```
/home/mrdino/Desktop/DTC/Pawin/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app with all routes
│   │   ├── models.py        # SQLAlchemy ORM models (8 tables)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── auth.py          # JWT + bcrypt helpers
│   │   └── database.py      # SQLAlchemy engine + session
│   ├── .env                 # Local SQLite config
│   ├── .env.production      # Production MySQL config
│   ├── requirements.txt
│   ├── create_admin.py      # Bootstrap admin user
│   ├── upload_assets.py     # Upload public/img to Cloudinary
│   ├── replace_urls.py      # Replace local img refs with Cloudinary URLs
│   ├── deploy.sh            # rsync + SSH deploy script
│   └── venv/                # Python virtual environment
│
└── pawin-frontend/
    ├── App.tsx              # Root component with routing + global state
    ├── index.html           # HTML entry + SEO meta tags
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   ├── robots.txt
    │   ├── sitemap.xml
    │   └── img/             # Static images (uploaded to Cloudinary)
    ├── scripts/
    │   ├── optimize-images.js
    │   └── generate-webp.js
    └── src/
        ├── index.tsx
        ├── index.css         # Tailwind + custom keyframes
        ├── App.tsx           # Empty (unused, root App.tsx is the real one)
        ├── services/
        │   └── api.ts        # API client (all backend calls)
        ├── components/
        │   ├── AdminDashboard.tsx  # Full admin panel (~1400+ lines)
        │   ├── AdminLogin.tsx
        │   ├── Hero.tsx
        │   ├── Nexus.tsx
        │   ├── Stats.tsx
        │   ├── PathToSuccess.tsx
        │   ├── FeaturedInnovations.tsx
        │   ├── PromoVideo.tsx
        │   ├── Testimonials.tsx
        │   ├── CTA.tsx
        │   ├── Contact.tsx
        │   ├── About.tsx
        │   ├── Careers.tsx
        │   ├── Innovators.tsx
        │   ├── Investors.tsx
        │   ├── Community.tsx
        │   ├── JoinModal.tsx
        │   ├── SignIn.tsx
        │   ├── SignUp.tsx
        │   ├── ProjectDetail.tsx
        │   ├── PrivacyPolicy.tsx
        │   ├── TermsOfService.tsx
        │   ├── Loader.tsx
        │   ├── Animated.tsx
        │   ├── ParticleBackground.tsx
        │   ├── ScrollToTop.tsx
        │   └── Logo.tsx
        ├── components/ui/         # Reusable UI primitives
        │   ├── button.tsx
        │   ├── card.tsx
        │   ├── input.tsx
        │   ├── label.tsx
        │   ├── sheet.tsx
        │   ├── scroll-area.tsx
        │   ├── navigation-menu.tsx
        │   ├── accordion.tsx
        │   ├── shifting-dropdown.tsx
        │   ├── sticky-footer.tsx
        │   ├── sticky-scroll-reveal.tsx
        │   ├── animated-counter.tsx
        │   ├── count-up.tsx
        │   ├── card-stack.tsx
        │   ├── dotted-surface.tsx
        │   ├── timeline.tsx
        │   ├── theme-toggle.tsx
        │   ├── gaming-login.tsx
        │   ├── auth-fuse.tsx
        │   └── animated-gradient-border.tsx
        ├── components/blocks/     # Composed section blocks
        │   ├── Navbar1Demo.tsx
        │   ├── shadcnblocks-com-navbar1.tsx
        │   └── StickyScrollRevealDemo.tsx
        └── lib/
            ├── utils.ts
            ├── supabase.ts
            └── audit.ts
    └── docs/
        └── ARCHITECTURE.md       # This file
```

---

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create user account |
| POST | `/api/auth/login` | No | Login (returns JWT) |
| GET | `/api/auth/me` | Yes | Get current user + profile |

### Applications (Join Modal / Programs)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/applications` | No | Submit application |
| GET | `/api/applications` | Admin | List all applications |
| PATCH | `/api/applications/{id}` | Admin | Update status (approve → auto-creates user) |
| DELETE | `/api/applications/{id}` | Admin | Remove application |

### Contact Messages
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/contact` | No | Submit contact form |
| GET | `/api/contact` | Admin | List all messages |
| PATCH | `/api/contact/{id}/process` | Admin | Toggle processed flag |
| DELETE | `/api/contact/{id}` | Admin | Remove message |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | Admin | List all users + profiles |
| POST | `/api/users` | Admin | Create a user (bcrypt password, auto-username, profile row) |
| PATCH | `/api/users/{id}` | Admin | Update name, email, username, role, password, active status |
| DELETE | `/api/users/{id}` | Admin | Delete user + profile (self-delete blocked) |

Notes:
- Duplicate email → `400`, duplicate username → `409`.
- `password` is optional on `PATCH`; omit/blank keeps the current hash.
- Deactivated users (`is_active = false`) are rejected at login with `403`.

### Events
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/events` | Admin | Create event |
| GET | `/api/events` | Public | List events |
| PUT | `/api/events/{id}` | Admin | Update event |
| DELETE | `/api/events/{id}` | Admin | Delete event |

### Site Content (Media Center)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/content` | Public | Get all site content key-value pairs |
| POST | `/api/content` | Admin | Create/update a content entry |
| DELETE | `/api/content/{id}` | Admin | Delete content entry |

### Moments (Community Moments)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/moments` | Public | List active moments |
| GET | `/api/moments/all` | Admin | List all moments |
| POST | `/api/moments` | Admin | Create moment |
| PUT | `/api/moments/{id}` | Admin | Update moment |
| DELETE | `/api/moments/{id}` | Admin | Delete moment |

### Audit Logs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/audit` | Admin | List audit logs |
| POST | `/api/audit` | Public | Create audit log entry |

### Media Upload
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/upload` | Admin | Upload file to Cloudinary |

---

## Database Schema (8 Tables)

### users
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) | UUID primary key |
| email | VARCHAR(255) | Unique, indexed |
| hashed_password | VARCHAR(255) | bcrypt hash |
| role | VARCHAR(50) | admin, member, innovator, investor |
| is_active | BOOLEAN | |
| created_at | DATETIME | |

### profiles
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) | UUID primary key |
| user_id | VARCHAR(36) | FK → users.id (unique) |
| full_name | VARCHAR(255) | |
| bio | TEXT | |
| avatar_url | VARCHAR(255) | |
| phone_number | VARCHAR(50) | |

### applications
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | Auto-increment |
| full_name | VARCHAR(255) | |
| email | VARCHAR(255) | |
| interest_type | VARCHAR(100) | innovator, investor, community, career, general |
| message | TEXT | |
| status | VARCHAR(50) | pending, approved, rejected |
| created_at | DATETIME | |

### contact_messages
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | Auto-increment |
| full_name | VARCHAR(255) | |
| email | VARCHAR(255) | |
| subject | VARCHAR(255) | |
| message | TEXT | |
| processed | BOOLEAN | Default false |
| created_at | DATETIME | |

### events
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | Auto-increment |
| title | VARCHAR(255) | |
| event_date | VARCHAR(50) | |
| event_time | VARCHAR(50) | |
| location_name | VARCHAR(255) | |
| venue | VARCHAR(255) | |
| maps_url | VARCHAR(500) | |
| description | TEXT | |
| image_url | VARCHAR(500) | |
| created_at | DATETIME | |

### site_content
| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(100) | Primary key (content key) |
| content_value | TEXT | The content value |
| updated_at | DATETIME | |

### moments
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | Auto-increment |
| title | VARCHAR(255) | |
| description | TEXT | |
| image_url | VARCHAR(500) | |
| sort_order | INTEGER | |
| is_active | BOOLEAN | |
| created_at | DATETIME | |

### audit_logs
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | Auto-increment |
| user_email | VARCHAR(255) | |
| action | VARCHAR(255) | |
| status | VARCHAR(50) | success, failure |
| created_at | DATETIME | |

---

## Site Content Keys (Media Center)

These keys in `site_content` drive the dynamic homepage content:

| Key | Purpose |
|-----|---------|
| `hero_image_1` through `hero_image_4` | Hero slideshow images |
| `success_step_{1-4}_title` | "Your Path to Success" step titles |
| `success_step_{1-4}_desc` | "Your Path to Success" step descriptions |
| `success_step_{1-4}_image` | "Your Path to Success" step images |
| `homepage_video_url` | Homepage promo video URL |
| `trajectory_stat_{1-N}_label` | Current Trajectory stat labels |
| `trajectory_stat_{1-N}_value` | Current Trajectory stat values |
| `review_{1-N}_name` | Testimonial author name |
| `review_{1-N}_role` | Testimonial author role |
| `review_{1-N}_quote` | Testimonial quote text |
| `review_{1-N}_avatar` | Testimonial author avatar URL |
| `featured_title` / `featured_description` | "What We Do" section content |

---

## Auth Flow

1. User submits credentials via `POST /api/auth/login` (OAuth2 form data)
2. Backend validates with bcrypt, returns JWT (expires 30min)
3. Frontend stores token in `localStorage` under `auth_token`
4. API client attaches `Authorization: Bearer <token>` to all requests
5. `verifyToken()` calls `GET /api/auth/me` on mount and after login
6. `authChange` custom event dispatches auth state changes globally
7. Logout clears localStorage and dispatches `authChange`

### Approval Flow (Application → User)

When admin sets application status to `approved`:
1. Maps `interest_type` → role (`innovator`→innovator, `investor`→investor, others→member)
2. Looks up user by email
3. If exists: updates role + profile name
4. If not: creates user with random password + profile
5. User can use "Forgot Password" to set their own password

---

## Key UI Components

### AdminDashboard
- Layout: fixed sidebar + scrollable main content
- Tabs: Dashboard, Users, Inquiries, Media Center, Events, Current Trajectory, Community Reviews, Programs, Audit Logs, Settings
- Toast notifications replace all native `alert()` calls (3s auto-dismiss)
- Loading spinners on uploads
- Profile dropdown in header

### Stats (Homepage)
- Fetches from `trajectory_stat_{N}_label`/`_value` keys dynamically
- Renders counters with CountUp animation

### Testimonials
- Fetches from `review_{N}_*` keys
- Carousel: 3 cards per slide, 700ms CSS transition, 5s auto-cycle, dot indicators
- Hidden entirely if no reviews exist

### Hero
- Multi-image crossfade slideshow from `hero_image_{1-4}`
- Falls back to hardcoded Cloudinary URL if no images

---

## Deployment

### Backend
```bash
cd /home/mrdino/Desktop/DTC/Pawin/backend
./deploy.sh   # Prompts for SSH password, rsyncs files, runs migration, restarts service
```

The script:
1. Uploads `app/` directory via rsync to `/root/backend/` on server
2. Copies `.env.production` to `.env` if needed
3. Runs `ALTER TABLE` migration for any missing columns
4. Restarts `pawin-backend` systemd service

### Frontend
```bash
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend
npx vite build
# Copy dist/ contents to server web root (e.g., /root/frontend/dist/)
```

### Server Service
- **Service name:** `pawin-backend`
- **Working dir:** `/root/backend`
- **Command:** `/root/backend/venv/bin/python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`
- **Proxy:** nginx proxies `/api` to `http://localhost:8000`

---

## Environment Variables

| Variable | Local | Production |
|----------|-------|------------|
| `DATABASE_URL` | `sqlite:///./pawin_local.db` | MySQL via CloudPanel |
| `SECRET_KEY` | Shared (09d2...) | Same |
| `ALGORITHM` | HS256 | HS256 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | 30 | 30 |
| `CLOUDINARY_CLOUD_NAME` | dtrxfs1zd | Same |
| `CLOUDINARY_API_KEY` | 513556268794843 | Same |
| `CLOUDINARY_API_SECRET` | VWtiuHpU... | Same |

---

## Development

### Local Setup
```bash
cd /home/mrdino/Desktop/DTC/Pawin/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python3 create_admin.py   # Creates admindtc@pawinplc.com / admin123
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Dev
```bash
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend
npm install
npm run dev   # Vite dev server on port 5174 (or 5173)
```

The Vite dev server proxies `/api` → `http://localhost:8000` (see `vite.config.ts`).

### Image Workflow
1. Place images in `public/img/`
2. Run `node scripts/optimize-images.js` to resize/compress
3. Run `python3 backend/upload_assets.py` to upload to Cloudinary
4. Run `python3 backend/replace_urls.py` to swap `img/` references to Cloudinary URLs

---
