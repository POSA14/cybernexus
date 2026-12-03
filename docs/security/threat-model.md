# SentinelX Threat Model

## Assets

- Organisation identity and membership data
- Security events and evidence
- Alert and incident conclusions
- API credentials
- Session credentials
- Audit records
- Reporting exports

## Trust boundaries

1. Browser to Next.js application.
2. Authenticated application to database.
3. Organisation API client to event ingestion route.
4. Next.js application to external integrations.
5. Database-backed jobs to future workers.

## Primary threats and controls

| Threat | Control |
|---|---|
| Cross-tenant access | Session-derived organisation ID, membership checks, scoped queries, negative integration tests |
| Privilege escalation | Server-side role checks, no client role trust, immutable membership transitions |
| Credential compromise | Argon2id passwords, secure cookies, session expiry, login auditing, reset rate limits |
| SQL injection | Parameterised `postgres` tagged queries and Zod validation |
| XSS | React escaping, strict CSP, sanitised rich input |
| CSRF | SameSite cookies and framework/authentication protections |
| API abuse | Authentication, key revocation, request limits, payload limits |
| Audit tampering | Append-only application pattern and protected write operations |
| Sensitive export leakage | Reuse tenant checks and stream-controlled CSV exports |
| SSRF | Deny unapproved outbound destinations; future integrations require allowlists |
| Replay or stale verification | Expiry, one-time token use, scoped reset tokens |

## Known limitations

- The MVP is initially single-region and may not provide disaster recovery independently of the provider.
- Real scanning, monitoring, cloud posture checks, and threat intelligence are not implemented until explicitly authorised integrations exist.
- Rule-based detection is transparent and explainable; it does not claim machine learning.
- The current deployment supports one configured organisation and a shared operator password, not separate accounts, memberships, or role-based access.
- The ingestion key is configured as a server secret for the single workspace. Rotation workflows and distributed rate limiting are not implemented.
