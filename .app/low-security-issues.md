# Low Security Issues — PAWIN PLC Pentest Findings

*Low-severity findings from the external web application security assessment (2026-10-25). These are hardening gaps with limited direct impact, but should be addressed as part of a comprehensive security program.*

## Low Findings Summary (18)

| # | Finding Title | CWE/Ref | Description |
|---|---|---|---|
| 1 | **Audit Log Injection: Any Authenticated User Can Forge Arbitrary Audit Entries** | low/low_Audit_Log_Injection_Any_Authenticated_User_Can_Forge_Arbitrary_Audit_Entries__111.md | Any authenticated user can forge arbitrary audit entries, undermining audit integrity and enabling repudiation. |
| 2 | **Broken Access Control / Excessive Data Exposure (missing role and ownership scoping on dashboard aggregate)** | low/low_Broken_Access_Control_Excessive_Data_Exposure_missing_role_and_ownership_scoping_on_dashboard_aggregate___173.md | Dashboard exposes aggregate data without proper role/ownership scoping, allowing visibility beyond intended privileges. |
| 3 | **Broken Access Control / Missing Function-Level Authorization on record creation** | low/low_Broken_Access_Control_Missing_Function-Level_Authorization_on_record_creation_CWE-862___149.md | Missing function-level authorization on record creation — users can create records they shouldn't have access to create. |
| 4 | **CORS wildcard with credentials and per-request origin reflection on PyPOS API** | low/low_CORS_wildcard_with_credentials_and_per-request_origin_reflection_on_PyPOS_API__158.md | CORS configuration allows wildcard origins with credentials enabled, and reflects per-request origin — enabling cross-origin data access. |
| 5 | **Client-controlled X-Forwarded-For lets an attacker forge the source IP** | low/low_Client-controlled_X-Forwarded_For_lets_an_attacker_forge_the_source_IP_recorded_in_PyPOS_login_sessions_and_audit_lo.md | Client can manipulate X-Forwarded-For header to forge source IP in login sessions and audit logs. |
| 6 | **Client-side-only admin route gating and robots.txt disclosure of /admin, /admin-login** | low/low_Client-side_only_admin_route_gating_and_robots.txt_disclosure_of_admin_admin-login__172.md | Admin routes are gated only on the client side; robots.txt discloses /admin and /admin-login endpoints. |
| 7 | **Information Disclosure (CWE-209 Generation of Error Message Containing Sensitive Information; CWE-204 username enumeration)** | low/low_Information_Disclosure_CWE-209_Generation_of_Error_Message_Containing_Sensitive_Information_CWE-204_username_enumera.md | Error messages contain sensitive information and enable username enumeration via CWE-204/CWE-209 patterns. |
| 8 | **Information Disclosure / Exposed Deployment Artifact (CWE-538/CWE-552)** | low/low_Information_Disclosure_Exposed_Deployment_Artifact_CWE-538_CWE-552___153.md | Deployment artifacts are exposed, potentially revealing internal implementation details, configurations, or credentials. |
| 9 | **Lowest-privilege employee can read any department's messages and plans** | low/low_Lowest-privilege_employee_can_read_any_department_s_messages_and_plans_including_admin-authored_content_and_author_e.md | Employees with lowest privilege can read any department's messages and plans, including admin-authored content and author emails. |
| 10 | **Lowest-privilege employee reads full security policy and complete RBAC route-permission matrix via GET /api/settings** | low/low_Lowest-privilege_employee_reads_full_security_policy_and_complete_RBAC_route-permission_matrix_via_GET_api_settings_.md | Lowest-privilege employee can read the full security policy and complete RBAC route-permission matrix via GET /api/settings. |
| 11 | **Missing HSTS, CSP and Permissions-Policy on pawinplc.com and pypos.pawinplc.com** | low/low_Missing_HSTS_CSP_and_Permissions-Policy_on_pawinplc.com_and_pypos.pawinplc.com__108.md | Missing HTTP security headers: HSTS, Content-Security-Policy, and Permissions-Policy on both domains. |
| 12 | **Open Redirect / Host Header Injection (CWE-601/CWE-644)** | low/low_Open_Redirect_Host_Header_Injection_CWE-601_CWE-644___150.md | Open redirect vulnerability enabling host header injection, potentially used for phishing or cache poisoning. |
| 13 | **PyPOS on_duty cashier reads item cost prices and the full org-wide stock-movement ledger** | low/low_PyPOS_on_duty_cashier_reads_item_cost_prices_and_the_full_org-wide_stock-movement_ledger_admin_actor_identity_refere.md | On-duty cashier can read item cost prices and the full org-wide stock-movement ledger including actor identity, references, and notes. |
| 14 | **Session cookie issued without Secure attribute and without __Host- prefix** | low/low_Session_cookie_issued_without_Secure_attribute_and_without___Host-_prefix__109.md | Session cookie lacks Secure flag and __Host prefix, making it vulnerable to downgrade and network attacks. |
| 15 | **Session fixation and non-hardened session cookies in CloudPanel's phpMyAdmin signon** | low/low_Session_fixation_and_non-hardened_session_cookies_in_CloudPanel_s_phpMyAdmin_signon_phpmyadmin_login.php___151.md | Session fixation risk and non-hardened session cookies in CloudPanel's phpMyAdmin sign-on page. |
| 16 | **Unauthenticated moment gallery disclosure of residual internal test data** | low/low_Unauthenticated_moment_gallery_disclosure_of_residual_internal_test_data_decorative_auth_gate_on_api_moments_all___1.md | Unauthenticated access to moment gallery reveals residual internal test data behind a decorative auth gate on /api/moments/all. |
| 17 | **Unauthenticated request-body reflection and 3x response amplification in FastAPI/Pydantic 422 errors** | low/low_Unauthenticated_request-body_reflection_and_3x_response_amplification_in_FastAPI_Pydantic_422_errors_on_www.pawinplc.md | Unauthenticated endpoints reflect request bodies in 422 validation errors, providing 3x response amplification for abuse. |
| 18 | **Weak Password Policy (CWE-521)** | low/low_Weak_Password_Policy_CWE-521___130.md | Password policy does not meet recommended complexity and rotation requirements (CWE-521). |

## Low Risk Themes

- **Information disclosure** — error messages, error artifacts, exposed configurations, data leakage across privilege boundaries
- **Security headers missing** — HSTS, CSP, Permissions-Policy not deployed
- **Session cookie issues** — missing Secure flag, missing __Host prefix, fixation risks
- **Client-side only protections** — admin route gating, route disclosure via robots.txt
- **CORS misconfigurations** — wildcard origins with credentials, origin reflection
- **Weened password policies** — insufficient complexity, length, or enforcement
- **Audit logging gaps** — injection possibilities, insufficient trails
- **Test data leakage** — residual internal data accessible without authentication

## Priority for DTC Wonders Platform

Based on these findings, the DTC Wonders platform should prioritize:

1. **Secure session cookies** — Always use `Secure` flag, consider `__Host-` prefix for same-site apps
2. **Security headers** — Implement HSTS, CSP, and Permissions-Policy from launch
3. **Role-based access control** — Ensure lowest-privilege users cannot read beyond their scope
4. **Error handling** — Sanitize all error messages, avoid leaking schema, hashes, or internal details
5. **CORS configuration** — Restrict origins explicitly; never enable wildcard + credentials
6. **Password policy** — Enforce minimum complexity, length, and rotation requirements
7. **Audit logging** — Server-side immutable audit trail; prevent forged entries
