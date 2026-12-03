# SentinelX System Architecture

## Status

This document records the current implementation and its limits. SentinelX now has a PostgreSQL-backed event and alert workflow, a single-operator sign-in, API ingestion, manual event entry, and an operations dashboard populated only from stored records. It does not collect telemetry itself or connect to external SIEM/EDR products.

## Architectural decision

CYBERNEXUS uses a modular monolith with Next.js App Router and PostgreSQL. The current persistence layer uses parameterised `postgres` tagged queries. Each capability should retain clear presentation, application, domain, and repository boundaries; services are not split into microservices before there is a concrete need.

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
- **Application:** Operator authentication, configured organisation context, event intake, alert state transitions, and audit records.
- **Domain:** Validated event fields and an explicit high/critical-to-alert rule.
- **Infrastructure:** PostgreSQL, parameterised queries, Argon2id password verification, encrypted cookie sessions, and a bearer-key ingestion route.
- **Privileged operations:** Server-only modules and Route Handlers.

## Implemented first slice

- One configured organisation and operator password.
- Manual and authenticated API event intake.
- PostgreSQL-persisted events and high/critical alerts.
- Alert acknowledgement and resolution.
- Transactional audit records for event and alert changes.
- Database-backed dashboard counts and empty states.

Multi-user memberships, granular roles, incident cases, asset inventory, exports, external connectors, and continuous monitoring are not yet implemented.

## Organisation isolation

Every event, alert, and audit record carries `organisation_id`. The application derives the organisation from the signed-in operator session; API ingestion derives it from server configuration. The request cannot select an organisation. The current deployment is single-organisation and does not yet implement membership management.

## API

`POST /api/v1/events` requires a bearer key, validates a bounded JSON payload, and writes the event, any generated alert, and audit rows transactionally. API key rotation, distributed rate limiting, and external source adapters remain future work.

## Background work

No background worker is implemented. A Next.js process is not presented as continuous monitoring. Long-running processing will be delegated to a separate worker in a later phase.

## Current application dependencies

- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4
- PostgreSQL client, `iron-session`, Argon2id WASM, Zod, ESLint 9

The dashboard uses CSS and native controls; it has no seeded data or chart dependency. The database schema is applied through ordered SQL migrations in `apps/web/db/migrations`.

Docker is not currently installed, but Docker Compose will be provided for developers who want local PostgreSQL. Neon remains the production database target.
