# PAWIN PLC Platform - Complete User & Administrator Manual

Welcome to the comprehensive manual for the PAWIN PLC platform. This document covers the user-facing website features, the administrative dashboard, and technical operations.

---

## 1. Overview
The PAWIN platform is designed to connect innovators and investors, showcasing groundbreaking projects and managing community events. 
- **Frontend:** Built with React, Vite, and Tailwind CSS.
- **Backend:** Built with Python, FastAPI, and SQLAlchemy.

---

## 2. Public-Facing Website

### 2.1 Homepage
The Homepage is the primary landing area for all visitors.
- **Hero Section:** Features a dynamic, optimized background video (managed via the Admin portal) and primary Call-to-Action (CTA) buttons.
- **Statistics:** Live counters showing Community Members, Innovations Funded, and Active Projects.
- **Featured Innovations:** A grid of project cards highlighting key initiatives. The images for these cards can be updated directly from the Admin Media Center.
- **Testimonials:** Reviews and feedback from the community.

![Homepage Overview](./screenshots/home.png)
*(Placeholder: Add screenshot of the homepage here)*

### 2.2 About & Community Pages
- **About Us:** Details PAWIN's mission, vision, and core team members.
- **Community:** Highlights recent events, gatherings, and community-driven initiatives.

### 2.3 Join Us (Applications)
Visitors can apply to join PAWIN as either an **Innovator** or an **Investor**.
- Clicking "Join Us" opens a modal where users provide their Name, Email, Role, and a brief message.
- These applications are sent directly to the Admin Dashboard for review.

### 2.4 Contact
A standard contact form allowing users to send inquiries directly to the PAWIN support team. Messages are logged in the backend and visible to Administrators.

---

## 3. Administrator Portal

The Admin Portal is a secure, restricted area for managing platform content and user data.

### 3.1 Accessing the Portal
1. Navigate to the Admin Login page (`/#/admin-login`).
2. Enter your authorized Administrator Email and Security Key (Password).
3. Upon successful authentication, you will be redirected to the Dashboard.

![Admin Login](./screenshots/admin_login.png)
*(Placeholder: Add screenshot of the admin login page here)*

### 3.2 Dashboard Overview
The main dashboard provides a high-level view of platform activity:
- Total Registered Users
- Total Events
- Pending Applications
- Unread Contact Messages

### 3.3 Managing Events
The **Events Tab** allows administrators to schedule and manage community gatherings.
- **Create Event:** Fill out the Title, Date, Time, Location, and Description.
- **Edit Event:** Click the "Edit" button on any existing event to populate the form and update its details in real-time.
- **Delete Event:** Remove canceled or past events.

![Event Management](./screenshots/admin_events.png)
*(Placeholder: Add screenshot of the events management tab here)*

### 3.4 Reviewing Applications & Messages
- **Applications Tab:** View all Innovator and Investor applications. You can approve, reject, or delete applications.
- **Messages Tab:** Read inquiries submitted via the public Contact page. Mark messages as "Processed" once they have been handled.

### 3.5 Media Center (Content Management)
The Media Center allows admins to update visual content on the public homepage without writing code.
- **Homepage Video:** Upload a new background video for the Hero section.
- **Featured Innovation Cards:** Upload new images for the 6 featured project cards on the homepage. 
- *Note: Media is securely uploaded and hosted via Cloudinary.*

![Media Center](./screenshots/admin_media.png)
*(Placeholder: Add screenshot of the media center here)*

### 3.6 Audit Logs
For security and accountability, every critical action performed by an admin (e.g., creating an event, deleting a user, updating media) is recorded in the **Audit Logs** tab. 

---

## 4. Technical Operations

### 4.1 Running the Platform Locally
**Terminal 1 (Backend):**
```bash
cd /home/mrdino/Desktop/DTC/Pawin/backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 (Frontend):**
```bash
cd /home/mrdino/Desktop/DTC/Pawin/pawin-frontend
npm run dev
```

### 4.2 Security & Authentication
- The platform uses **JWT (JSON Web Tokens)** for secure authentication.
- Tokens expire after 30 minutes (configurable).
- All admin routes on the FastAPI backend are protected by a `get_current_user` dependency that strictly checks for the `admin` role.

### 4.3 Database Management
- **Local:** Uses SQLite (`pawin_local.db`).
- **Production:** Uses MySQL (hosted on CloudPanel).
- The `create_admin.py` script is used to provision the initial administrator account.

---
*End of Manual. To add real screenshots, take screenshots of the running application, place them in a `screenshots` folder inside this `docs` directory, and the images will automatically render in this document.*
