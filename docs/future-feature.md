# Future Feature: Web Push Notifications

## Overview

Browser push notifications (via the Push API + Service Workers) would allow the platform to send system-level notifications to users even when the browser tab is closed. Currently, notification delivery relies on Server-Sent Events (SSE) which only works while the page is open.

## How It Works

```
Admin creates notification
        │
        ▼
    FastAPI POST /api/notifications
        │
        ├── SSE broadcast (existing — in-app real-time)
        │
        └── Web Push (new)
                │
                ├── Iterate push_subscriptions table
                ├── Encrypt payload with user's public key
                └── Send via browser push service
                        │
                        ├── Tab open → service worker shows notification
                        └── Tab closed → OS/browser shows notification
```

## What Needs to Be Built

### Backend

| Item | Details |
|------|---------|
| VAPID keys | Generate once via `pywebpush` CLI. Store public key in `.env` (`VAPID_PUBLIC_KEY`) and private key in `.env` (`VAPID_PRIVATE_KEY`). |
| `PushSubscription` model | New table: `push_subscriptions` — columns: `id` (INT PK), `endpoint` (TEXT), `auth_key` (VARCHAR), `p256dh_key` (VARCHAR), `user_agent` (VARCHAR), `user_id` (VARCHAR FK → users, nullable), `created_at` (DATETIME) |
| `POST /api/push/subscribe` | Accept `{ endpoint, keys: { auth, p256dh }, user_agent }`. Upsert (replace on duplicate endpoint). Optional `user_id` if authenticated. |
| `DELETE /api/push/subscribe` | Remove subscription by endpoint. Call on logout. |
| Push on notification create | After SSE broadcast, also iterate all subscriptions and call `webpush.send()` with notification title/message. |
| Dependency | Add `pywebpush` to `requirements.txt` |

### Frontend

| Item | Details |
|------|---------|
| Service Worker | `public/sw.js` — listen for `push` event, parse JSON payload, call `self.registration.showNotification()`. Must NOT be hashed by Vite (serve from root via vite.config). |
| Registration | On app mount, check `"Notification" in window && "serviceWorker" in navigator`. If supported, register `sw.js` and call `Notification.requestPermission()`. |
| Subscription | After SW is active, call `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })`. POST the result to `/api/push/subscribe`. |
| Permission state | Track `Notification.permission` — if `"denied"`, show in-app hint explaining how to re-enable. |
| Logout cleanup | Call `DELETE /api/push/subscribe` with the current endpoint. |

### VAPID Key Generation

```bash
pip install pywebpush
python3 -c "
from pywebpush import generate_vapid_keys
keys = generate_vapid_keys()
print('VAPID_PUBLIC_KEY=' + keys['public_key'])
print('VAPID_PRIVATE_KEY=' + keys['private_key'])
"
```

## Side Effects & Trade-offs

| Concern | Impact |
|---------|--------|
| **Permission prompt** | Browser shows a native dialog on first visit. If denied, permanently blocked — no way to re-ask. Timing matters. |
| **Service worker caching** | SW intercepts all fetch requests in its scope. Can cache stale assets and break deploys unless `skipWaiting` + `clients.claim()` + version busting is implemented. |
| **Maintenance** | Browser push protocol has quirks (Chrome 4K payload limit, Firefox encryption). VAPID keys need rotation. |
| **Orphaned subscriptions** | Logging out on one tab doesn't unsubscribe other tabs. You'd push to users who already logged out. |
| **No delivery guarantee** | Push is fire-and-forget. If the browser is offline or push service is down, the notification is dropped silently. |
| **Mobile battery/data** | Waking the SW for every push consumes resources on mobile. |
| **Auth targeting** | Push subscriptions are per-browser, not per-account. To target specific users, store `user_id` on the subscription and filter at send time. |
| **HTTPS required** | Push API only works on HTTPS (or localhost). Production already has HTTPS via CloudPanel/nginx — no issue. |

## Recommendation

Skip push notifications for now. The SSE-based in-app notification system already covers the core use case (admin → all users, real-time badge). Push adds complexity for marginal benefit unless you specifically need users to be notified when the tab is closed.
