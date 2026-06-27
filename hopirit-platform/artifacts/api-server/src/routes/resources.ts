import { Router } from "express";
import { db } from "@workspace/db";
import { resourcesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/resources", async (req, res): Promise<void> => {
  try {
    const { type, status } = req.query as Record<string, string>;
    const conditions = [];
    if (type) conditions.push(eq(resourcesTable.type, type));
    if (status) conditions.push(eq(resourcesTable.status, status));

    const resources = await db.select().from(resourcesTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(resourcesTable.name);

    res.json(resources.map(formatResource));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/resources", async (req, res): Promise<void> => {
  try {
    const body = req.body;
    const [resource] = await db.insert(resourcesTable).values({
      name: body.name,
      type: body.type,
      quantity: body.quantity,
      lat: body.lat,
      lng: body.lng,
      location: body.location,
      contact: body.contact,
      status: "available",
    }).returning();

    res.status(201).json(formatResource(resource));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/resources/:id", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const body = req.body;
    const updates: Record<string, any> = {};

    if (body.status !== undefined) updates.status = body.status;
    if (body.quantity !== undefined) updates.quantity = body.quantity;
    if (body.lat !== undefined) updates.lat = body.lat;
    if (body.lng !== undefined) updates.lng = body.lng;
    if (body.location !== undefined) updates.location = body.location;
    if (body.assignedTo !== undefined) updates.assignedTo = body.assignedTo;

    const [resource] = await db.update(resourcesTable).set(updates).where(eq(resourcesTable.id, id)).returning();

    if (!resource) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    res.json(formatResource(resource));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatResource(r: any) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    status: r.status,
    quantity: r.quantity,
    lat: r.lat ?? null,
    lng: r.lng ?? null,
    location: r.location ?? null,
    assignedTo: r.assignedTo ?? null,
    contact: r.contact ?? null,
  };
}

export default router;
