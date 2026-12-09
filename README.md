# CYBERNEXUS SentinelX

SentinelX is the security-operations workspace in the CYBERNEXUS repository. It accepts security events from an authenticated API or an operator, persists them in PostgreSQL, creates reviewable alerts for high- and critical-severity events, and records event and alert changes in an audit table.

The interface reads only the configured workspace's database records. It contains no seeded sample events, fabricated totals, or simulated live telemetry. The app does **not** collect endpoint/network telemetry or connect to a SIEM by itself: an authorised source must send events to the ingestion API.

## What works today

- Private operator sign-in using an Argon2id password hash and an HTTP-only, eight-hour session cookie.
- PostgreSQL migrations for security events, alerts, and audit records.
- Manual event entry from the authenticated workspace.
- `POST /api/v1/events` for authenticated JSON ingestion, with input validation and a 16 KB request limit.
- Tenant-scoped event and alert queries. The organisation ID comes from server configuration/session, never from the browser request.
- Automatic, explainable alert creation when an event is classified as `high` or `critical`.
- Alert acknowledgement and resolution, with event and alert changes recorded in the audit table.
- Responsive operations dashboard that displays real database values and honest empty states.

This is an operational first release for **one configured organisation and one operator password**. It does not yet include multiple user accounts, invitations, granular roles, external SIEM connectors, automatic endpoint monitoring, incident case management, asset inventory, or report exports. Do not treat ingestion as continuous monitoring until you connect and verify the event-producing systems.

## Requirements

- Node.js 20.9 or later
- npm
- PostgreSQL 15 or later, local or hosted

## Local setup (Windows PowerShell)

Run commands from the repository root.

1. Install dependencies and create a local environment file:

   ```powershell
   npm.cmd install
   Copy-Item apps\web\.env.example apps\web\.env.local
   ```

2. Edit `apps\web\.env.local`:
   - Set `DATABASE_URL` to your PostgreSQL connection string.
   - Set `SENTINELX_ORGANISATION_ID` to a stable identifier for this workspace.
   - Set `SENTINELX_ORGANISATION_NAME` to the name shown in the interface.
   - Generate separate random values for `SENTINELX_SESSION_SECRET` and `SENTINELX_INGESTION_API_KEY`:

     ```powershell
     node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
     ```

   - Generate the Argon2id password hash. The password prompt does not echo typed characters:

     ```powershell
     npm.cmd run auth:hash --workspace web
     ```

     Put the resulting `$argon2id$...` value in `SENTINELX_OPERATOR_PASSWORD_HASH`. In `.env.local`, prefix each `$` in the hash with a backslash (for example, `\$argon2id\$...`) so Next.js does not expand it as an environment variable. Store the generated secrets securely and never commit `.env.local`.

3. Apply the database schema:

   ```powershell
   npm.cmd run db:migrate --workspace web
   ```

4. Start the app and open `http://localhost:3000`:

   ```powershell
   npm.cmd run dev
   ```

The app displays a setup checklist instead of example records when required configuration is missing. For production, provide these values through the hosting platform's secret manager, use HTTPS and a managed PostgreSQL service, and run migrations as a deployment step.

## Send an event

Configure your collector or integration to send `POST` requests to `/api/v1/events`. Authenticate with the configured ingestion key in the `Authorization: Bearer <key>` header. Example from PowerShell:

```powershell
$headers = @{ Authorization = "Bearer <SENTINELX_INGESTION_API_KEY>" }
$event = @{
  title = "Repeated failed sign-ins"
  source = "identity"
  asset = "auth-gateway-01"
  severity = "high"
  occurredAt = (Get-Date).ToUniversalTime().ToString("o")
  description = "Optional event context"
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:3000/api/v1/events" `
  -Method Post `
  -Headers $headers `
  -ContentType "application/json" `
  -Body $event
```

Required fields are `title` (3–160 characters), `source` (2–80 characters), `severity` (`critical`, `high`, `medium`, or `low`), and an ISO-8601 `occurredAt` timestamp. `asset` and `description` are optional. A successful response returns the stored record's ID. High and critical events also create an alert; medium and low events are stored without an alert.

The configured ingestion key currently belongs to the single configured workspace. Keep it on trusted server-side collectors, rotate it using your secret manager, and do not put it in browser JavaScript or source control. The endpoint rejects missing/invalid credentials and oversized or invalid payloads.

## Commands

```powershell
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
npm.cmd run start
npm.cmd run db:migrate --workspace web
npm.cmd run auth:hash --workspace web
```

## How the request path works

1. An operator signs in with the configured password. The app verifies the Argon2id hash and issues an encrypted, HTTP-only session cookie.
2. The dashboard reads event and alert rows from PostgreSQL, scoped to the organisation in the server-side session. Empty tables produce empty states and zero counts.
3. An operator can add an event in the workspace, or an authorised server-side collector can submit an event to the versioned API.
4. The ingestion route checks the bearer key, bounds and validates the JSON body, and derives the organisation from server configuration. It never trusts an organisation ID from the request.
5. Event creation, any high/critical alert, and their audit records are written in one database transaction.
6. An operator can acknowledge or resolve an alert. The state change and audit record are written together.

See [SentinelX requirements](docs/product/sentinelx-requirements.md), [system architecture](docs/architecture/system-architecture.md), [database design](docs/architecture/database-design.md), and [threat model](docs/security/threat-model.md) for planned capabilities and security boundaries.

VulnTrack, CloudShield, ThreatBridge, PhishGuard, and CyberCare are roadmap products, not part of this application.
