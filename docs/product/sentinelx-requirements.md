# SentinelX MVP Requirements

## SentinelX MVP

SentinelX is the first usable CYBERNEXUS application. Demo values must be visibly identified; genuine metrics must be derived from stored records.

## In scope

- Public site and authentication pages
- Organisation-aware dashboard
- Security events
- Transparent rule-based detection
- Alerts and alert history
- Incidents and incident timeline
- Assets
- Reports and CSV export
- Audit logs
- Team management
- API v1 event ingestion
- Role-based access control

## Roles

- **Owner:** full organisation and membership administration.
- **Administrator:** operational administration excluding critical owner-only actions.
- **Analyst:** event, alert, incident, asset, and report operations.
- **Viewer:** read-only access.

## MVP acceptance criteria

1. `npm run build` completes successfully.
2. The application runs locally.
3. The interface is responsive and accessible.
4. Registration and login create durable, secure sessions.
5. Protected routes and APIs reject unauthenticated requests.
6. Viewers cannot mutate operational records.
7. Organisation B cannot read or mutate Organisation A records.
8. PostgreSQL migrations and seed data work in development.
9. Events can be manually created and viewed.
10. Detection rules explain and generate alerts.
11. Analysts can acknowledge and resolve alerts.
12. Incidents can be created and resolved.
13. Assets can be registered and updated.
14. Audit events are generated for sensitive operations.
15. CSV exports contain only authorised organisation records.
16. API payloads are validated, limited, and authenticated.
17. Automated unit, integration, security, and browser tests pass.
18. Production deployment is verified without exposing secrets.
19. Documentation matches implemented capabilities.
