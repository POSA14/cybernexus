import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getDatabase } from "@/lib/db";

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(160),
  source: z.string().trim().min(2).max(80),
  asset: z.string().trim().max(120).optional().default(""),
  severity: z.enum(["critical", "high", "medium", "low"]),
  description: z.string().trim().max(2000).optional().default(""),
  occurredAt: z.coerce.date(),
});

export type EventInput = z.infer<typeof eventSchema>;

export type SecurityEvent = {
  id: string;
  title: string;
  source: string;
  asset: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  occurred_at: Date;
  created_at: Date;
  created_by: string;
};

export type Alert = {
  id: string;
  event_id: string;
  title: string;
  source: string;
  severity: "critical" | "high";
  status: "open" | "acknowledged" | "resolved";
  explanation: string;
  created_at: Date;
};

export async function createSecurityEvent(
  organisationId: string,
  actorId: string,
  event: EventInput,
) {
  const sql = getDatabase();
  const eventId = randomUUID();

  await sql.begin(async (transaction) => {
    await transaction`
      INSERT INTO security_events (
        id, organisation_id, title, source, asset, severity, description, occurred_at, created_by
      ) VALUES (
        ${eventId}, ${organisationId}, ${event.title}, ${event.source}, ${event.asset},
        ${event.severity}, ${event.description}, ${event.occurredAt}, ${actorId}
      )
    `;

    await transaction`
      INSERT INTO audit_logs (id, organisation_id, actor_id, action, entity_type, entity_id, details)
      VALUES (
        ${randomUUID()}, ${organisationId}, ${actorId}, 'event.created', 'security_event',
        ${eventId}, ${transaction.json({ source: event.source, severity: event.severity })}
      )
    `;

    if (event.severity === "critical" || event.severity === "high") {
      const alertId = randomUUID();
      const explanation = `Event reported with ${event.severity} severity; analyst review is required.`;
      await transaction`
        INSERT INTO alerts (id, organisation_id, event_id, severity, explanation)
        VALUES (${alertId}, ${organisationId}, ${eventId}, ${event.severity}, ${explanation})
      `;
      await transaction`
        INSERT INTO audit_logs (id, organisation_id, actor_id, action, entity_type, entity_id, details)
        VALUES (
          ${randomUUID()}, ${organisationId}, ${actorId}, 'alert.created', 'alert', ${alertId},
          ${transaction.json({ eventId, explanation })}
        )
      `;
    }
  });

  return eventId;
}

export async function getDashboardData(organisationId: string) {
  const sql = getDatabase();
  const [summaryRows, events, alerts] = await Promise.all([
    sql`
      SELECT
        count(*) FILTER (WHERE created_at >= now() - interval '24 hours')::int AS events_24h,
        count(*) FILTER (
          WHERE severity IN ('critical', 'high')
            AND created_at >= now() - interval '24 hours'
        )::int AS high_priority_24h
      FROM security_events
      WHERE organisation_id = ${organisationId}
    `,
    sql<SecurityEvent[]>`
      SELECT id, title, source, asset, severity, description, occurred_at, created_at, created_by
      FROM security_events
      WHERE organisation_id = ${organisationId}
      ORDER BY occurred_at DESC, created_at DESC
      LIMIT 12
    `,
    sql<Alert[]>`
      SELECT a.id, a.event_id, e.title, e.source, a.severity, a.status, a.explanation, a.created_at
      FROM alerts a
      JOIN security_events e ON e.id = a.event_id
      WHERE a.organisation_id = ${organisationId}
      ORDER BY
        CASE a.status WHEN 'open' THEN 0 WHEN 'acknowledged' THEN 1 ELSE 2 END,
        a.created_at DESC
      LIMIT 12
    `,
  ]);
  const [openAlertRows] = await sql`
    SELECT count(*)::int AS count
    FROM alerts
    WHERE organisation_id = ${organisationId} AND status = 'open'
  `;

  return {
    summary: {
      events24h: summaryRows[0]?.events_24h ?? 0,
      highPriority24h: summaryRows[0]?.high_priority_24h ?? 0,
      openAlerts: openAlertRows.count,
    },
    events,
    alerts,
  };
}

export async function updateAlert(
  organisationId: string,
  actorId: string,
  alertId: string,
  status: "acknowledged" | "resolved",
) {
  const sql = getDatabase();

  return sql.begin(async (transaction) => {
    const [updatedAlert] = await transaction`
      UPDATE alerts
      SET status = ${status}, updated_at = now()
      WHERE id = ${alertId}
        AND organisation_id = ${organisationId}
        AND status <> 'resolved'
        AND (status = 'open' OR ${status} = 'resolved')
      RETURNING id
    `;

    if (!updatedAlert) return false;

    await transaction`
      INSERT INTO audit_logs (id, organisation_id, actor_id, action, entity_type, entity_id)
      VALUES (${randomUUID()}, ${organisationId}, ${actorId}, ${`alert.${status}`}, 'alert', ${alertId})
    `;
    return true;
  });
}
