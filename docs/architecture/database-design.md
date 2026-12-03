# SentinelX Database Design

## Tenant boundary

All business records owned by an organisation include `organisation_id`. Application queries must include organisation context and, when applicable, ownership or membership constraints. Current queries use parameterised `postgres` tagged templates.

## Planned core entities

- `User`: person identity and account status.
- `Account`: external authentication provider account.
- `Session`: server-side session record.
- `VerificationToken`: email verification or password-reset token with expiry.
- `Organisation`: tenant.
- `OrganisationMember`: user membership and organisation role.
- `Role` and `Permission`: normalised access model.
- `Asset`: organisation-owned monitored asset.
- `SecurityEvent`: ingested or manually created security event.
- `DetectionRule`: versioned rule used for transparent detection.
- `DetectionMatch`: explanation of a rule match.
- `Alert`: one or more alerts generated from events.
- `Incident`: analyst-managed security incident.
- `IncidentNote`: append-only investigation comment.
- `InvestigationEvidenceReference`: safe evidence pointer.
- `AuditLog`: append-only organisational and authentication audit record.
- `Report`: report metadata and generated export record.
- `Integration`: authorised external integration configuration.
- `ApiKey`: organisation API credential metadata; never store the raw key.
- `BackgroundJob`: durable asynchronous work queue.
- `Notification`: user-visible notification.

## Currently implemented tables

- `SecurityEvent`: organisation-scoped event received through the API or entered by an operator.
- `Alert`: review item created transactionally for high and critical events.
- `AuditLog`: records event creation and alert creation/state changes.
- `schema_migrations`: applied SQL migration identifiers.

## Required constraints

- Referential integrity with organisation-scoped foreign keys.
- Unique organisation membership `(organisationId, userId)`.
- Unique API key fingerprint.
- Unique role and permission names.
- Indexed organisation, status, severity, source, type, and timestamp fields.
- Created and updated timestamps on mutable records.
- No cascade delete that silently removes security evidence or audit history.

## Service invariants

- Never trust client organisation IDs or role claims.
- Derive organisation and role from session membership.
- Do not accept API keys containing plaintext secrets for later reuse.
- Hash operator passwords with Argon2id.
- Store API key hashes or fingerprints only.
- Audit security-sensitive state transitions.
