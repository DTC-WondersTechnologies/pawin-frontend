# 03 — Admin Guide: User Accounts

Everything an administrator needs to manage PAWIN member accounts.

**Location:** Admin Dashboard → sidebar → **Users** (`User Directory`).

---

## 1. What you see

Each row shows:

| Column | Contents |
|---|---|
| **User** | Avatar (or initial), full name, email |
| **Role** | `member`, `innovator`, `investor` or `admin` |
| **Joined** | Account creation date |
| **Actions** | ✏️ Edit, 🗑️ Delete |

Above the table:

- **N accounts** — total count.
- **＋ Add User** — opens the create dialog.

The page header also has **Refresh Data** (reloads the list from the server).

---

## 2. Create a user

1. Click **＋ Add User**.
2. Fill in:

| Field | Required | Notes |
|---|---|---|
| Full Name | ✅ | Shown on the public site, e.g. `Jonas Japhet Leonard` |
| Email | ✅ | Must be unique; used to sign in |
| Username | — | Blank = auto-generated from the email prefix |
| Role | ✅ | Member / Innovator / Investor / Admin |
| Password | ✅ | Bcrypt-hashed server-side |
| Account Active | — | Unticked = cannot sign in |

3. Click **Create User**.

On success you get a toast and the table refreshes in place (no page reload).

**Errors you may see**

| Message | Meaning |
|---|---|
| `Email already registered` | Another account uses that email |
| `Username already taken` | Pick another username or leave it blank |
| `Password is required for a new user` | Create form needs a password |

---

## 3. Edit a user

1. Click ✏️ on the row.
2. The dialog opens pre-filled (password is always blank).
3. Change anything you need:
   - Name, email, username, role
   - **New Password** — leave blank to keep the current one
   - **Account Active** — untick to lock the account out
4. Click **Save Changes**.

> Editing yourself and unticking *Account Active* is possible — avoid it,
> you will be locked out on your next login.

---

## 4. Delete a user

1. Click 🗑️ on the row.
2. Confirm the dialog: **Delete <name>? This cannot be undone.**

The row disappears immediately and the delete is sent to the server. If the
server rejects it, the list reloads and an error toast explains why.

**You cannot delete the account you are signed in with** — the API answers
`You cannot delete your own account`.

---

## 5. Roles

| Role | Meaning |
|---|---|
| `member` | Regular community member |
| `innovator` | Has applied/joined as an innovator |
| `investor` | Has applied/joined as an investor |
| `admin` | Full dashboard access; can manage every tab |

Only `admin` can call the Users endpoints. Changing a role takes effect on the
user's next login/token refresh.

---

## 6. Deactivation vs deletion

| Action | Effect |
|---|---|
| Untick **Account Active** | Data preserved, login blocked with HTTP 403 |
| **Delete** | Account and profile permanently removed |

Prefer deactivation for temporary suspensions or when a person may return.

---

## 7. Behaviour notes

- Saves are **optimistic**: the UI updates instantly, then confirms with the server.
- Only the Users dataset is refetched after a change — no full-page refresh,
  so scroll position and open dialogs are preserved.
- Every create/update/delete writes an entry to **Audit Logs**
  (`Created user …`, `Updated user …`, `Deleted user …`).
- Passwords are never displayed anywhere in the dashboard.

---

## 8. API reference (for developers)

All endpoints require an admin Bearer token.

```http
GET    /api/users            # list users + profiles
POST   /api/users            # create
PATCH  /api/users/{id}       # update (password optional)
DELETE /api/users/{id}       # delete (self-delete blocked)
```

Example — create:

```bash
curl -X POST https://www.pawinplc.com/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "new.user@example.com",
    "password": "changeme123",
    "full_name": "New User",
    "role": "innovator",
    "is_active": true
  }'
```

Example — update role only:

```bash
curl -X PATCH https://www.pawinplc.com/api/users/<id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role": "investor"}'
```

Example — deactivate:

```bash
curl -X PATCH https://www.pawinplc.com/api/users/<id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_active": false}'
```

---

## 9. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Add User button does nothing | Check the browser console; the modal may be blocked by an old cached bundle — hard reload |
| `Not enough permissions` | Your token is not an admin token, or it expired — log out and in |
| Changes not visible for others | They must reload; the dashboard does not push live updates |
| User says "account deactivated" | Untick/retick **Account Active** or ask an admin |
| Deleted user can still log in | They hold a valid JWT until it expires — restart sessions or change `SECRET_KEY` only as a last resort |
