# SentinelX System Architecture

## Status

This is the Phase 0 blueprint. The current workspace contains only CYBERNEXUS brand assets. No application has been implemented yet.

## Architectural decision

CYBERNEXUS will use a modular monolith with Next.js App Router, PostgreSQL, and Prisma. Each SentinelX capability will have a presentation layer, application service, domain rules, and database repository boundary. This is preferable to premature microservices because it keeps transactional workflows reliable while preserving clear module boundaries for later extraction.

## Repository layout

```text
apps/web/
  app/
  components/
  features/
  lib/
  services/
  styles/
  types/
packages/
  database/
  auth/
  validation/
  ui/
  security/
  types/
  config/
prisma/
docs/
tests/
scripts/
.github/workflows/
```

## Runtime layers

- **Presentation:** Server Components and accessible client components.
- **Application:** Authentication, organisation access, event, alert, incident, asset, report, and audit workflows.
- **Domain:** Severity rules, alert state transitions, incident lifecycle, and detection engines.
- **Infrastructure:** Prisma, Auth.js, external integrations, file export, and audit sinks.
- **Privileged operations:** Server-only modules and Route Handlers.

## SentinelX MVP modules

1. Organisation and tenant context
2. Registration, login, session, and role enforcement
3. Security event ingestion and management
4. Rule-based detection and alert creation
5. Alert assignment and investigation
6. Incident lifecycle and evidence references
7. Asset registration and ownership
8. CSV reporting
9. Audit logging

## Organisation isolation

Every organisation-owned record includes `organisationId`. Protected application services and database queries must derive the organisation from the authenticated session and require an explicit membership check. A record ID by itself is never authorisation.

## API

Versioned route handlers will use `/api/v1/...`. Responses use a common success/error shape. Public registration and login routes are exceptions to protected-route middleware and still require validation and abuse controls.

## Background work

Initial implementation uses database-backed jobs for future work. A Next.js process will not be presented as continuous monitoring. Long-running processing will be delegated to a separate worker in a later phase.

## Initial dependencies

- Next.js 15.5.9
- React 19
- TypeScript 5
- Tailwind CSS 3
- Prisma 6
- Auth.js 0.41
- Zod
- Lucide React
- Recharts
- Vitest
- React Testing Library
- Playwright
- ESLint

Docker is not currently installed, but Docker Compose will be provided for developers who want local PostgreSQL. Neon remains the production database target.
