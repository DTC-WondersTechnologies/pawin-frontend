# Critical Security Issues — PAWIN PLC Pentest Findings

*Summary of critical and key findings from the external web application security assessment (2026-10-25).*

## Critical Security Issues Identified (9)

1. **Broken Authentication / Weak Credentials** (finding 117) — Weak credential policies enabling unauthorized access.

2. **JWT Forgery via Publicly Known Default FastAPI SECRET_KEY** on www.pawinplc.com — credential-less admin takeover possible.

3. **Organization-wide default password "admin123"** reused across 7 of 12 EIMS accounts including super_admin.

4. **Platform-wide shared-password re-issue endpoint** acts as a global credential backdoor on the EIMS API.

5. **Privilege Escalation via Client-Controlled "role" Field** in Self-Registration (Mass Assignment) — finding 110.

6. **PyPOS JWT signing key exposed** in public GitHub repo — enables credential-free admin token forgery (finding 140).

7. **PyPOS admin account takeover** via default password "admin123" and unthrottled login — full POS data + user management access.

8. **Stored Cross-Site Scripting (CWE-79)** — CMS content rendered via dangerouslySetInnerHTML (finding 112).

9. **Weak admin password on EIMS API** enables unauthenticated super_admin account takeover (finding 115).

## Key Findings Summary

| Severity | Count | Description |
|----------|-------|-------------|
| **Critical** | 9 | Direct compromise with no/trivial preconditions: JWT forgery, default passwords, privilege escalation, XSS, credential backdoors |
| **High** | 12 | Severe exposure/integrity impact: broken access control, session management flaws, business logic issues, exposed keys |
| **Medium** | 28 | Meaningful weakness assisting further attack: account enumeration, missing authorization, insecure recovery, CORS issues, audit gaps |
| **Low** | 18 | Hardening gap / limited impact: weak password policy, info disclosure, session cookie issues, open redirect |

## Critical Risk Themes

- **Default credentials "admin123"** across multiple systems (EIMS, PyPOS, CMS)
- **JWT token vulnerabilities** — signing keys exposed, tokens surviving password changes, credential-less forgery
- **Privilege escalation** — mass assignment, missing object-level authorization, role field control
- **Stored XSS** — CMS content via dangerouslySetInnerHTML, legal content, legal page XSS
- **Credential backdoors** — shared password re-issue endpoints, global credential reset without authentication
- **Insufficient audit logging** — forged audit entries, no server-side trail, repudiation risks