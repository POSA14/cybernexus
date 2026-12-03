"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type EventSeverity = "Critical" | "High" | "Medium" | "Low";

type SecurityEvent = {
  time: string;
  title: string;
  source: string;
  asset: string;
  severity: EventSeverity;
  status: string;
};

const events: SecurityEvent[] = [
  { time: "09:42:18", title: "Multiple failed sign-in attempts", source: "Identity", asset: "auth-gateway-01", severity: "High", status: "Investigating" },
  { time: "09:38:04", title: "Unusual outbound traffic", source: "Network", asset: "web-prod-03", severity: "Medium", status: "New" },
  { time: "09:31:52", title: "Endpoint protection disabled", source: "Endpoint", asset: "fin-workstation-12", severity: "Critical", status: "Escalated" },
  { time: "09:24:17", title: "Privileged role assigned", source: "Identity", asset: "cloud-console", severity: "Medium", status: "Reviewed" },
  { time: "09:16:39", title: "Known malware signature detected", source: "Endpoint", asset: "eng-laptop-08", severity: "High", status: "Investigating" },
];

const navigation = [
  { label: "Overview", icon: "grid", href: "#overview", active: true },
  { label: "Security events", icon: "pulse", href: "#events", count: "24" },
  { label: "Alerts", icon: "bell", href: "#alerts", count: "8" },
  { label: "Incidents", icon: "shield", href: "#incidents", count: "3" },
  { label: "Assets", icon: "layers", href: "#assets" },
];

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
    pulse: <><path d="M3 12h4l3-8 4 16 3-8h4"/><path d="M3 20h18" opacity=".35"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.5 4.5"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4"/></>,
  };
  return <svg {...common}>{paths[name] ?? paths.grid}</svg>;
}

function TrendChart() {
  const points = "0,92 30,88 60,91 90,69 120,74 150,66 180,72 210,50 240,57 270,45 300,51 330,31 360,37 390,26 420,33 450,14 480,20 510,9";
  return (
    <svg className="trend-chart" viewBox="0 0 510 120" preserveAspectRatio="none" role="img" aria-label="Illustrative event volume trend for the demo workspace">
      <defs><linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity=".2"/><stop offset="100%" stopColor="#22d3ee" stopOpacity="0"/></linearGradient></defs>
      {[20, 50, 80, 110].map((y) => <line key={y} x1="0" x2="510" y1={y} y2={y} className="chart-grid" />)}
      <polygon points={`0,120 ${points} 510,120`} fill="url(#trend-fill)" />
      <polyline points={points} className="chart-line" />
      <circle cx="450" cy="14" r="4" className="chart-dot" />
    </svg>
  );
}

function SeverityBadge({ severity }: { severity: EventSeverity }) {
  return <span className={`severity severity-${severity.toLowerCase()}`}><span />{severity}</span>;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("All severity");
  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesQuery = `${event.title} ${event.source} ${event.asset}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (severity === "All severity" || event.severity === severity);
  }), [query, severity]);

  return (
    <main className="app-shell" id="overview">
      <aside className="sidebar" aria-label="Main navigation">
        <a className="brand" href="#overview" aria-label="CYBERNEXUS SentinelX home">
          <Image src="/cybernexus-logo.svg" alt="CYBERNEXUS" width={186} height={50} priority />
        </a>
        <div className="workspace-switcher"><div className="workspace-mark">N</div><div className="workspace-copy"><span>WORKSPACE</span><strong>Northstar Labs</strong></div><span className="switcher-caret">⌄</span></div>
        <div className="nav-label">SECURITY OPERATIONS</div>
        <nav className="primary-nav">
          {navigation.map((item) => <a key={item.label} href={item.href} className={`nav-link${item.active ? " active" : ""}`}>
            <Icon name={item.icon} /><span>{item.label}</span>{item.count && <span className="nav-count">{item.count}</span>}
          </a>)}
        </nav>
        <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Icon name="shield" size={16}/></div><strong>SentinelX</strong><span>Security operations</span><div className="plan-progress"><i /></div><small>DEMO WORKSPACE</small></div><div className="profile-row"><div className="avatar">SA</div><div><strong>Semiu Adebayo</strong><span>Workspace owner</span></div><span className="profile-more">•••</span></div></div>
      </aside>

      <section className="main-panel">
        <header className="topbar"><div className="breadcrumbs"><span>SentinelX</span><Icon name="chevron" size={14}/><strong>Overview</strong></div><div className="topbar-actions"><span className="environment-pill"><i /> Demo environment</span><span className="icon-button" aria-hidden="true"><Icon name="bell"/></span><div className="top-avatar" aria-label="Semiu Adebayo">SA</div></div></header>

        <div className="page-content">
          <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> SECURITY OVERVIEW <span className="eyebrow-divider">/</span> WEDNESDAY, 03 DECEMBER 2026</div><h1>Good morning, Semiu <span>✦</span></h1><p>Here’s what’s happening across your security environment.</p></div><span className="date-button"><Icon name="clock" size={16}/> Last 24 hours</span></div>

          <div className="demo-notice"><span className="notice-symbol">i</span><p><strong>Demo workspace</strong> — These sample records illustrate the interface. No live systems are connected and no security monitoring is taking place.</p><span className="demo-tag">SAMPLE DATA</span></div>

          <section className="metrics-grid" aria-label="Sample security metrics">
            <article className="metric-card"><div className="metric-top"><span>Events received</span><span className="metric-icon cyan"><Icon name="pulse" size={17}/></span></div><div className="metric-value">1,284</div><div className="metric-foot"><span className="trend-up">↗ 12.8%</span><span>vs. previous period</span><span className="metric-spark spark-cyan">▁▂▂▃▂▄▃▅▄▆▅▇</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>Open alerts</span><span className="metric-icon amber"><Icon name="bell" size={17}/></span></div><div className="metric-value">08 <small>of 24</small></div><div className="metric-foot"><span className="metric-status"><i/> 3 need attention</span><span className="metric-spark spark-amber">▂▂▃▂▄▃▅▄▃▅▄▆</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>Active incidents</span><span className="metric-icon red"><Icon name="shield" size={17}/></span></div><div className="metric-value">03</div><div className="metric-foot"><span>1 high priority</span><span className="metric-spark spark-red">▂▁▂▃▂▂▄▃▂▄▃▅</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>Assets monitored</span><span className="metric-icon blue"><Icon name="layers" size={17}/></span></div><div className="metric-value">146</div><div className="metric-foot"><span className="metric-status">Across 4 groups</span><span className="metric-spark spark-blue">▂▂▃▃▄▃▄▅▅▆▆▇</span></div></article>
          </section>

          <section className="content-grid">
            <article className="panel chart-panel" id="events"><div className="panel-heading"><div><h2>Event activity</h2><p>Security events over the selected period</p></div><span className="subtle-select">All sources</span></div><div className="chart-summary"><strong>1,284</strong><span>events <i>↗ 12.8%</i></span></div><TrendChart/><div className="chart-axis"><span>12 AM</span><span>4 AM</span><span>8 AM</span><span>12 PM</span><span>4 PM</span><span>8 PM</span><span>Now</span></div></article>
            <article className="panel alert-panel" id="alerts"><div className="panel-heading"><div><h2>Alert breakdown</h2><p>By severity · last 24 hours</p></div><a className="text-link" href="#events">View all <Icon name="arrow" size={14}/></a></div><div className="alert-total"><div className="donut"><div><strong>24</strong><span>Total</span></div></div><div className="alert-legend"><div><i className="legend-critical"/><span>Critical</span><strong>2</strong></div><div><i className="legend-high"/><span>High</span><strong>6</strong></div><div><i className="legend-medium"/><span>Medium</span><strong>9</strong></div><div><i className="legend-low"/><span>Low</span><strong>7</strong></div></div></div><div className="alert-footer"><span><i/> 8 alerts remain open</span><a href="#events">Review alerts <Icon name="chevron" size={13}/></a></div></article>
          </section>

          <section className="panel events-panel"><div className="panel-heading events-heading"><div><h2>Recent security events</h2><p>A sample of activity across your environment</p></div><a className="text-link" href="#events">All events <Icon name="arrow" size={14}/></a></div><div className="event-controls"><label className="search-box"><Icon name="search" size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events or assets" aria-label="Search events or assets"/><kbd>⌘ K</kbd></label><label className="filter-select"><Icon name="filter" size={15}/><select value={severity} onChange={(event) => setSeverity(event.target.value)} aria-label="Filter events by severity"><option>All severity</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></label><span className="filter-button"><Icon name="clock" size={15}/> Last 24 hours</span></div>
            <div className="table-scroll"><table><thead><tr><th>EVENT</th><th>SOURCE</th><th>ASSET</th><th>SEVERITY</th><th>STATUS</th><th>TIME</th></tr></thead><tbody>{filteredEvents.map((event) => <tr key={`${event.time}-${event.asset}`}><td><span className="event-title">{event.title}</span></td><td><span className="source-cell"><span className={`source-dot source-${event.source.toLowerCase()}`}/>{event.source}</span></td><td><code>{event.asset}</code></td><td><SeverityBadge severity={event.severity}/></td><td><span className={`status status-${event.status.toLowerCase()}`}><i/>{event.status}</span></td><td className="time-cell">{event.time}</td></tr>)}</tbody></table>{filteredEvents.length === 0 && <div className="empty-state">No sample events match this search.</div>}</div>
            <div className="table-footer"><span>Showing <strong>{filteredEvents.length}</strong> matching sample events in this demo view</span></div>
          </section>

          <section className="bottom-grid"><article className="panel incident-panel" id="incidents"><div className="panel-heading"><div><h2>Active incidents</h2><p>Priority investigations</p></div><a className="text-link" href="#incidents">View all <Icon name="arrow" size={14}/></a></div><div className="incident-row"><span className="incident-priority priority-high">P1</span><div><strong>Suspicious account activity</strong><span>INC-2026-0042 · Assigned to you</span></div><span className="incident-age">18m ago</span></div><div className="incident-row"><span className="incident-priority priority-medium">P2</span><div><strong>Endpoint policy deviation</strong><span>INC-2026-0041 · J. Okafor</span></div><span className="incident-age">2h ago</span></div></article><article className="panel asset-panel" id="assets"><div className="panel-heading"><div><h2>Asset health</h2><p>Coverage across registered assets</p></div><a className="text-link" href="#assets">Inventory <Icon name="arrow" size={14}/></a></div><div className="health-row"><span><i className="health-dot healthy"/>Healthy</span><strong>128</strong><div className="health-track"><i className="healthy-bar"/></div><span className="health-percent">87.7%</span></div><div className="health-row"><span><i className="health-dot warning"/>Needs review</span><strong>14</strong><div className="health-track"><i className="warning-bar"/></div><span className="health-percent">9.6%</span></div><div className="health-row"><span><i className="health-dot offline"/>Unreachable</span><strong>4</strong><div className="health-track"><i className="offline-bar"/></div><span className="health-percent">2.7%</span></div></article></section>

          <footer className="page-footer"><span>CYBERNEXUS SentinelX <i/> SECURE. MONITOR. INNOVATE.</span><span>Demo interface · Sample data only</span></footer>
        </div>
      </section>
    </main>
  );
}
