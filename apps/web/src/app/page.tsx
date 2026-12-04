import Image from "next/image";
import { logout } from "./actions";
import { EventForm } from "./event-form";
import { LoginForm } from "./login-form";
import { changeAlertStatus } from "./actions";
import { getDashboardData, type Alert, type SecurityEvent } from "@/lib/events";
import { getConfigurationIssues, getOperator } from "@/lib/session";

export const metadata = {
  title: "Security operations | SentinelX",
};

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{ notice?: string }>;
};

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(value));
}

function ConfigurationPage({ issues }: { issues: string[] }) {
  return (
    <main className="setup-page">
      <section className="setup-card">
        <div className="brand-banner">
          <Image
            alt="CYBERNEXUS — Secure, Monitor, Innovate"
            height={320}
            priority
            src="/cybernexus-logo.svg"
            width={1200}
          />
        </div>
        <p className="section-kicker">INSTALLATION</p>
        <h1>Connect your workspace</h1>
        <p className="setup-intro">
          SentinelX stores actual security events in PostgreSQL. Configure the required
          environment variables to open this private workspace.
        </p>
        <ol className="setup-list">
          {issues.map((issue) => <li key={issue}><code>{issue}</code></li>)}
        </ol>
        <p className="setup-note">
          Start with <code>apps/web/.env.example</code>. Generate a password hash with
          <code> npm run auth:hash --workspace web</code>, then apply the schema with
          <code> npm run db:migrate --workspace web</code>.
        </p>
        <p className="setup-footnote">No sample records are included or displayed.</p>
      </section>
    </main>
  );
}

function NavigationIcon({ name }: { name: "overview" | "events" | "alerts" }) {
  const icon = {
    overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></>,
    events: <><path d="M3 12h4l3-7 4 14 3-7h4" /><path d="M3 20h18" /></>,
    alerts: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  }[name];

  return (
    <svg aria-hidden="true" className="nav-glyph" fill="none" height="17" viewBox="0 0 24 24" width="17">
      {icon}
    </svg>
  );
}

function Severity({ severity }: { severity: SecurityEvent["severity"] }) {
  return <span className={`severity severity-${severity}`}>{severity}</span>;
}

function EventRows({ events }: { events: SecurityEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-mark" aria-hidden="true">+</span>
        <h3>No events recorded</h3>
        <p>Events appear here after you record one or connect an event source.</p>
        <a className="inline-link" href="#ingest">Record your first event <span aria-hidden="true">→</span></a>
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr><th>EVENT</th><th>SOURCE</th><th>ASSET</th><th>SEVERITY</th><th>OBSERVED</th></tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td>
                <span className="event-title">{event.title}</span>
                {event.description && <span className="event-description">{event.description}</span>}
              </td>
              <td>{event.source}</td>
              <td><code>{event.asset || "—"}</code></td>
              <td><Severity severity={event.severity} /></td>
              <td className="date-cell">{formatDate(event.occurred_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AlertRow({ alert }: { alert: Alert }) {
  return (
    <li className="alert-row">
      <span className={`alert-indicator indicator-${alert.severity}`} aria-hidden="true" />
      <div className="alert-copy">
        <div className="alert-title-row">
          <strong>{alert.title}</strong>
          <Severity severity={alert.severity} />
        </div>
        <p>{alert.explanation}</p>
        <span className="alert-meta">{alert.source} <span aria-hidden="true">·</span> {formatDate(alert.created_at)}</span>
      </div>
      <div className="alert-actions">
        <span className={`alert-status status-${alert.status}`}>{alert.status}</span>
        {alert.status !== "resolved" && (
          <div className="alert-buttons">
            {alert.status === "open" && (
              <form action={changeAlertStatus}>
                <input name="alertId" type="hidden" value={alert.id} />
                <input name="status" type="hidden" value="acknowledged" />
                <button className="quiet-button" type="submit">Acknowledge</button>
              </form>
            )}
            <form action={changeAlertStatus}>
              <input name="alertId" type="hidden" value={alert.id} />
              <input name="status" type="hidden" value="resolved" />
              <button className="quiet-button" type="submit">Resolve</button>
            </form>
          </div>
        )}
      </div>
    </li>
  );
}

function AlertList({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) {
    return (
      <div className="compact-empty">
        <span className="empty-mark" aria-hidden="true">✓</span>
        <div><strong>No alerts yet</strong><p>High and critical events create reviewable alerts.</p></div>
      </div>
    );
  }
  return <ul className="alert-list">{alerts.map((alert) => <AlertRow key={alert.id} alert={alert} />)}</ul>;
}

export default async function Home({ searchParams }: HomeProps) {
  const issues = getConfigurationIssues();
  if (issues.length > 0) return <ConfigurationPage issues={issues} />;

  const operator = await getOperator();
  if (!operator) return <LoginForm />;

  const [dashboard, params] = await Promise.all([
    getDashboardData(operator.organisationId),
    searchParams,
  ]);
  const organisationName = process.env.SENTINELX_ORGANISATION_NAME || operator.organisationId;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand-lockup" href="#overview" aria-label="SentinelX overview">
          <span className="brand-banner">
            <Image
              alt="CYBERNEXUS — Secure, Monitor, Innovate"
              height={320}
              priority
              src="/cybernexus-logo.svg"
              width={1200}
            />
          </span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-name"><span className="workspace-dot" />{organisationName}</div>
        <nav className="primary-nav" aria-label="Workspace navigation">
          <a className="nav-link active" href="#overview"><NavigationIcon name="overview" />Overview</a>
          <a className="nav-link" href="#events"><NavigationIcon name="events" />Events</a>
          <a className="nav-link" href="#alerts"><NavigationIcon name="alerts" />Alerts<span className="nav-count">{dashboard.summary.openAlerts}</span></a>
        </nav>
        <div className="sidebar-bottom">
          <span className="workspace-label">DATA STATUS</span>
          <p>Connected to your event store.</p>
          <span className="sidebar-divider" />
          <span className="workspace-label">SIGNED IN</span>
          <div className="operator-row"><span className="operator-avatar">OP</span><span>Workspace operator</span></div>
          <form action={logout}><button className="sign-out-button" type="submit">Sign out</button></form>
        </div>
      </aside>

      <main className="main-panel" id="overview">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span aria-hidden="true">/</span><strong>Overview</strong></div>
          <span className="topbar-org">{organisationName}</span>
        </header>
        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="section-kicker">SECURITY OPERATIONS</p>
              <h1>Overview</h1>
              <p className="page-description">Review events and work through alerts from your connected sources.</p>
            </div>
            <a className="primary-button heading-action" href="#ingest">Record an event <span aria-hidden="true">+</span></a>
          </section>

          {params.notice === "event-created" && <p className="notice-success" role="status">Event saved to the workspace.</p>}
          {params.notice === "invalid-event" && <p className="notice-error" role="alert">The event could not be saved. Check the fields and try again.</p>}
          {params.notice === "invalid-alert" && <p className="notice-error" role="alert">That alert action could not be applied.</p>}

          <section className="metrics-grid" aria-label="Workspace event metrics">
            <article className="metric-card">
              <span className="metric-label">Events · last 24 hours</span>
              <strong>{dashboard.summary.events24h.toLocaleString()}</strong>
              <span className="metric-caption">Stored event records</span>
            </article>
            <article className="metric-card">
              <span className="metric-label">Open alerts</span>
              <strong>{dashboard.summary.openAlerts.toLocaleString()}</strong>
              <span className="metric-caption">Require analyst review</span>
            </article>
            <article className="metric-card">
              <span className="metric-label">High-priority events · 24h</span>
              <strong>{dashboard.summary.highPriority24h.toLocaleString()}</strong>
              <span className="metric-caption">Critical or high severity</span>
            </article>
          </section>

          <section className="panel events-panel" id="events">
            <div className="panel-heading">
              <div><p className="section-kicker">ACTIVITY</p><h2>Recent events</h2><p>Latest records in this workspace.</p></div>
              <span className="record-count">{dashboard.events.length} shown</span>
            </div>
            <EventRows events={dashboard.events} />
          </section>

          <section className="panel alerts-panel" id="alerts">
            <div className="panel-heading">
              <div><p className="section-kicker">TRIAGE</p><h2>Alerts</h2><p>Generated when an ingested event is marked high or critical.</p></div>
              <span className="record-count">{dashboard.summary.openAlerts} open</span>
            </div>
            <AlertList alerts={dashboard.alerts} />
          </section>

          <section className="panel ingestion-panel" id="ingest">
            <div className="panel-heading">
              <div><p className="section-kicker">EVENT INTAKE</p><h2>Connect your workflow</h2><p>Record an event manually or send validated JSON to the ingestion endpoint.</p></div>
            </div>
            <div className="ingestion-content">
              <EventForm />
              <div className="api-instructions">
                <span className="api-method">POST</span>
                <code>/api/v1/events</code>
                <p>Send a bearer token in the <code>Authorization</code> header. Set it in <code>SENTINELX_INGESTION_API_KEY</code>; never expose it in browser code.</p>
                <pre><code>{`{
  "title": "Repeated failed sign-ins",
  "source": "identity",
  "asset": "auth-gateway-01",
  "severity": "high",
  "occurredAt": "2026-12-03T09:42:18Z",
  "description": "Optional event context"
}`}</code></pre>
              </div>
            </div>
          </section>

          <footer className="page-footer">
            <span>CYBERNEXUS / SENTINELX</span>
            <span>Event records shown are read from this workspace database.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
