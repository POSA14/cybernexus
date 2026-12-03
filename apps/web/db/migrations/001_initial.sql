CREATE TABLE security_events (
    id uuid PRIMARY KEY,
    organisation_id text NOT NULL,
    title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
    source text NOT NULL CHECK (char_length(source) BETWEEN 2 AND 80),
    asset text NOT NULL DEFAULT '',
    severity text NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    description text NOT NULL DEFAULT '',
    occurred_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    created_by text NOT NULL
);

CREATE INDEX security_events_organisation_created_idx
    ON security_events (organisation_id, created_at DESC);
CREATE INDEX security_events_organisation_severity_idx
    ON security_events (organisation_id, severity, created_at DESC);

CREATE TABLE alerts (
    id uuid PRIMARY KEY,
    organisation_id text NOT NULL,
    event_id uuid NOT NULL REFERENCES security_events (id),
    severity text NOT NULL CHECK (severity IN ('critical', 'high')),
    status text NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'acknowledged', 'resolved')),
    explanation text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (organisation_id, event_id)
);

CREATE INDEX alerts_organisation_status_created_idx
    ON alerts (organisation_id, status, created_at DESC);

CREATE TABLE audit_logs (
    id uuid PRIMARY KEY,
    organisation_id text NOT NULL,
    actor_id text NOT NULL,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_logs_organisation_created_idx
    ON audit_logs (organisation_id, created_at DESC);
