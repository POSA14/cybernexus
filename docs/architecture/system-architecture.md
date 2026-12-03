# SentinelX System Architecture

## Status

This document records the Phase 0 blueprint and the current implementation boundary. The repository now has an npm workspace containing `apps/web`, plus an initial responsive SentinelX dashboard. The dashboard is a UI demonstration with clearly identified sample data; no backend or live security monitoring is implemented.

## Architectural decision

CYBERNEXUS will use a modular monolith with Next.js App Router, PostgreSQL, and Prisma. Each SentinelX capability will have a presentation layer, application service, domain rules, and database repository boundary. This is preferable to premature microservices because it keeps transactional workflows reliable while preserving clear module boundaries for later extraction.

## Repository layout

```text
apps/web/src/app/            Next.js App Router and SentinelX UI
apps/web/public/             CYBERNEXUS web logo and favicon
cybernexus_brand_assets/     Source brand assets
docs/                        Product, architecture, and security documents
packages/                    Shared modules, to be added when a real second consumer exists
```

The npm workspace and root scripts are in place. Shared packages are intentionally deferred until there is concrete reuse; the initial app remains a modular monolith.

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

## Current application dependencies

- Next.js 15.5.9
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint 9 and TypeScript 5

The first UI milestone uses inline SVG icons and a small CSS chart, so it does not add an icon or chart package. Prisma, authentication, validation, and automated test dependencies are deferred until their implementation phases. Reconcile this list with the lockfile whenever dependencies are added or changed.

Docker is not currently installed, but Docker Compose will be provided for developers who want local PostgreSQL. Neon remains the production database target.
