import { Router } from "express";
import { db } from "@workspace/db";
import { incidentsTable, resourcesTable, hazardZonesTable, activityTable, usersTable } from "@workspace/db";
import { eq, sql, and, gte } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  try {
    const incidents = await db.select().from(incidentsTable);
    const resources = await db.select().from(resourcesTable);
    const zones = await db.select().from(hazardZonesTable);
    const users = await db.select().from(usersTable);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const total = incidents.length;
    const active = incidents.filter(i => i.status === "active").length;
    const critical = incidents.filter(i => i.severity === "critical").length;
    const pending = incidents.filter(i => i.status === "pending").length;
    const resolvedToday = incidents.filter(i => i.status === "resolved" && i.resolvedAt && i.resolvedAt >= today).length;
    const totalResources = resources.reduce((sum, r) => sum + r.quantity, 0);
    const deployedResources = resources.filter(r => r.status === "deployed").reduce((sum, r) => sum + r.quantity, 0);
    const activeZones = zones.filter(z => z.active).length;
    const activeCitizens = users.filter(u => u.role === "citizen" && u.isActive).length;

    const incidentsByType: Record<string, number> = {};
    const incidentsBySeverity: Record<string, number> = {};

    for (const inc of incidents) {
      incidentsByType[inc.type] = (incidentsByType[inc.type] || 0) + 1;
      incidentsBySeverity[inc.severity] = (incidentsBySeverity[inc.severity] || 0) + 1;
    }

    const resolved = incidents.filter(i => i.status === "resolved" && i.verifiedAt && i.resolvedAt);
    const avgResponseTime = resolved.length > 0
      ? resolved.reduce((sum, i) => {
          const diff = (i.resolvedAt!.getTime() - i.reportedAt.getTime()) / 60000;
          return sum + diff;
        }, 0) / resolved.length
      : 42.5;

    res.json({
      totalIncidents: total,
      activeIncidents: active,
      criticalIncidents: critical,
      pendingIncidents: pending,
      resolvedToday,
      totalResources,
      deployedResources,
      activeHazardZones: activeZones,
      activeCitizens,
      responseTimeAvgMin: Math.round(avgResponseTime * 10) / 10,
      incidentsByType,
      incidentsBySeverity,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/heatmap", async (req, res): Promise<void> => {
  try {
    const incidents = await db.select().from(incidentsTable);
    const points = incidents.map(inc => ({
      lat: inc.lat,
      lng: inc.lng,
      weight: inc.severity === "critical" ? 1.0 : inc.severity === "high" ? 0.7 : inc.severity === "medium" ? 0.4 : 0.2,
      type: inc.type,
      incidentId: inc.id,
    }));
    res.json(points);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/recent-activity", async (req, res): Promise<void> => {
  try {
    const limit = Number(req.query.limit) || 20;
    const activities = await db.select().from(activityTable)
      .orderBy(sql`${activityTable.timestamp} DESC`)
      .limit(limit);

    res.json(activities.map(a => ({
      id: a.id,
      type: a.type,
      message: a.message,
      timestamp: a.timestamp.toISOString(),
      incidentId: a.incidentId ?? null,
      severity: a.severity ?? null,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
