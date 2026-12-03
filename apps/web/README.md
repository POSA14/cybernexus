# CYBERNEXUS SentinelX

SentinelX is the first web product in the CYBERNEXUS security ecosystem. This workspace currently contains the first responsive dashboard interface. Its event records and metrics are illustrative sample data; the application is not connected to monitored systems and does not perform security monitoring.

## Requirements

- Node.js and npm
- Windows PowerShell users can invoke npm as `npm.cmd` when local script execution policy blocks `npm.ps1`.

## Run locally

From this directory:

```powershell
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:3000`. The dashboard's event search and severity filter work on the included sample records. Authentication, database persistence, APIs, alert workflows, and real monitoring are not implemented yet.

## Available commands

```powershell
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
npm.cmd run start
```

## Current implementation

- Next.js App Router, React, and TypeScript
- Tailwind CSS 4 processing with a brand-specific CSS design system
- Responsive SentinelX overview, sample event table, and sample metrics
- Client-side search and severity filtering for the displayed sample events

## Roadmap

The next engineering phases are the application foundation and design system, followed by PostgreSQL and Prisma, authentication and tenant isolation, and then persisted security event, alert, incident, asset, audit, and report workflows. See the root `docs` directory for the architecture, threat model, and MVP requirements.
