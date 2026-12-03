# CYBERNEXUS

**SECURE. MONITOR. INNOVATE.**

CYBERNEXUS is a cybersecurity technology ecosystem. SentinelX, its security operations product, is the first application in development. This repository currently contains the monorepo foundation, brand assets, architecture documents, and a responsive SentinelX dashboard interface.

> The current dashboard is a UI demonstration. Its events and metrics are sample data; it is not connected to systems and does not provide live monitoring, authentication, or incident response.

## Repository

```text
apps/web/                   SentinelX Next.js application
cybernexus_brand_assets/    Approved logos, favicon, and palette
docs/                       Architecture, security, and product requirements
```

## Requirements

- Node.js 20.9 or later
- npm

From the repository root in Windows PowerShell:

```powershell
npm.cmd install
npm.cmd run dev
```

Then open `http://localhost:3000`. If the workspace dependencies are already installed, run `npm.cmd run dev` directly.

## Commands

```powershell
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
npm.cmd run start
```

## Product direction

SentinelX is being developed first. Planned capabilities include organisation-aware access, security event management, explainable detection rules, alerts, incident workflows, asset inventory, audit records, and reports. These capabilities are not implemented by the current UI demonstration. See [SentinelX requirements](docs/product/sentinelx-requirements.md), [system architecture](docs/architecture/system-architecture.md), [database design](docs/architecture/database-design.md), and [threat model](docs/security/threat-model.md).

VulnTrack, CloudShield, ThreatBridge, PhishGuard, and CyberCare are roadmap products and are not part of the current implementation.
