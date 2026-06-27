import { Router } from "express";
import { db } from "@workspace/db";
import { hazardZonesTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/hazard-zones", async (req, res): Promise<void> => {
  try {
    const zones = await db.select().from(hazardZonesTable).orderBy(hazardZonesTable.createdAt);
    res.json(zones.map(formatZone));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/hazard-zones", async (req, res): Promise<void> => {
  try {
    const body = req.body;
    const [zone] = await db.insert(hazardZonesTable).values({
      name: body.name,
      type: body.type,
      level: body.level,
      centerLat: body.centerLat,
      centerLng: body.centerLng,
      radiusKm: body.radiusKm,
      description: body.description,
      active: true,
    }).returning();

    await db.insert(activityTable).values({
      type: "hazard_created",
      message: `Hazard zone "${body.name}" (${body.level}) created`,
      severity: body.level === "emergency" ? "critical" : body.level === "warning" ? "high" : "medium",
    });

    res.status(201).json(formatZone(zone));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/hazard-zones/:id", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const body = req.body;
    const updates: Record<string, any> = { updatedAt: new Date() };

    if (body.name !== undefined) updates.name = body.name;
    if (body.level !== undefined) updates.level = body.level;
    if (body.active !== undefined) updates.active = body.active;
    if (body.radiusKm !== undefined) updates.radiusKm = body.radiusKm;
    if (body.description !== undefined) updates.description = body.description;

    const [zone] = await db.update(hazardZonesTable).set(updates).where(eq(hazardZonesTable.id, id)).returning();

    if (!zone) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    res.json(formatZone(zone));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/hazard-zones/:id", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
    await db.delete(hazardZonesTable).where(eq(hazardZonesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatZone(zone: any) {
  return {
    ...zone,
    createdAt: zone.createdAt?.toISOString?.() ?? zone.createdAt,
    updatedAt: zone.updatedAt?.toISOString?.() ?? zone.updatedAt,
  };
}

export default router;
