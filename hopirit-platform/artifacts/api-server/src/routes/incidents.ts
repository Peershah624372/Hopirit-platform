import { Router } from "express";
import { db } from "@workspace/db";
import { incidentsTable, incidentMediaTable, activityTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

router.get("/incidents", async (req, res): Promise<void> => {
  try {
    const { status, severity, type, limit } = req.query as Record<string, string>;
    const conditions = [];
    if (status) conditions.push(eq(incidentsTable.status, status as any));
    if (severity) conditions.push(eq(incidentsTable.severity, severity as any));
    if (type) conditions.push(eq(incidentsTable.type, type as any));

    const incidents = await db
      .select()
      .from(incidentsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .limit(Number(limit) || 50)
      .orderBy(sql`${incidentsTable.reportedAt} DESC`);

    const mapped = incidents.map(formatIncident);
    res.json(mapped);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/incidents", async (req, res): Promise<void> => {
  try {
    const body = req.body;
    const [incident] = await db.insert(incidentsTable).values({
      title: body.title,
      description: body.description,
      type: body.type,
      severity: body.severity,
      lat: body.lat,
      lng: body.lng,
      address: body.address,
      reportedBy: body.reportedBy,
      affectedCount: body.affectedCount,
      mediaUrls: body.mediaUrls || [],
      mediaTypes: body.mediaTypes || [],
      assignedResources: [],
    }).returning();

    await db.insert(activityTable).values({
      type: "incident_reported",
      message: `New ${body.severity} ${body.type} incident reported: ${body.title}`,
      incidentId: incident.id,
      severity: body.severity,
    });

    res.status(201).json(formatIncident(incident));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/incidents/nearby", async (req, res): Promise<void> => {
  try {
    const { lat, lng, radiusKm } = req.query as Record<string, string>;
    const radius = Number(radiusKm) || 10;
    const centerLat = Number(lat);
    const centerLng = Number(lng);

    const incidents = await db.select().from(incidentsTable).where(
      sql`(
        6371 * acos(
          cos(radians(${centerLat})) * cos(radians(${incidentsTable.lat})) *
          cos(radians(${incidentsTable.lng}) - radians(${centerLng})) +
          sin(radians(${centerLat})) * sin(radians(${incidentsTable.lat}))
        )
      ) <= ${radius}`
    );

    res.json(incidents.map(formatIncident));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/incidents/:id", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, id));
    if (!incident) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(formatIncident(incident));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/incidents/:id", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const body = req.body;
    const updates: Record<string, any> = {};

    if (body.status !== undefined) updates.status = body.status;
    if (body.severity !== undefined) updates.severity = body.severity;
    if (body.description !== undefined) updates.description = body.description;
    if (body.assignedResources !== undefined) updates.assignedResources = body.assignedResources;
    if (body.affectedCount !== undefined) updates.affectedCount = body.affectedCount;
    if (body.priorityScore !== undefined) updates.priorityScore = body.priorityScore;
    if (body.status === "verified") updates.verifiedAt = new Date();
    if (body.status === "resolved") updates.resolvedAt = new Date();

    const [incident] = await db.update(incidentsTable).set(updates).where(eq(incidentsTable.id, id)).returning();

    if (!incident) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    if (body.status) {
      await db.insert(activityTable).values({
        type: body.status === "resolved" ? "incident_resolved" : "incident_verified",
        message: `Incident "${incident.title}" status updated to ${body.status}`,
        incidentId: incident.id,
        severity: incident.severity,
      });
    }

    res.json(formatIncident(incident));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/incidents/:id/media", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const { url, mediaType, caption } = req.body;

    const [media] = await db.insert(incidentMediaTable).values({
      incidentId: id,
      url,
      mediaType,
      caption,
    }).returning();

    const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, id));
    if (incident) {
      const newUrls = [...(incident.mediaUrls || []), url];
      const newTypes = [...(incident.mediaTypes || []), mediaType];
      await db.update(incidentsTable).set({ mediaUrls: newUrls, mediaTypes: newTypes }).where(eq(incidentsTable.id, id));
    }

    res.status(201).json({
      id: media.id,
      incidentId: media.incidentId,
      url: media.url,
      mediaType: media.mediaType,
      caption: media.caption,
      uploadedAt: media.uploadedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatIncident(incident: any) {
  return {
    ...incident,
    reportedAt: incident.reportedAt?.toISOString?.() ?? incident.reportedAt,
    verifiedAt: incident.verifiedAt?.toISOString?.() ?? incident.verifiedAt,
    resolvedAt: incident.resolvedAt?.toISOString?.() ?? incident.resolvedAt,
    assignedResources: incident.assignedResources || [],
    mediaUrls: incident.mediaUrls || [],
    mediaTypes: incident.mediaTypes || [],
  };
}

export default router;
