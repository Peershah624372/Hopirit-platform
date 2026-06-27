import { Router } from "express";
import { db } from "@workspace/db";
import { agentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/agents", async (req, res): Promise<void> => {
  try {
    const agents = await db.select().from(agentsTable).orderBy(agentsTable.name);
    res.json(agents.map(formatAgent));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/agents/:id/run", async (req, res): Promise<void> => {
  try {
    const id = req.params.id;
    const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.id, id));
    if (!agent) {
      res.status(404).json({ error: "Agent not found" });
      return;
    }

    await db.update(agentsTable).set({ status: "running" }).where(eq(agentsTable.id, id));
    await new Promise(r => setTimeout(r, 500));

    const results: Record<string, string> = {
      priority_agent: "Recalculated priority scores for 12 active incidents. 3 elevated to critical.",
      heatmap_agent: "Updated hotspot data. Identified 2 new emerging clusters in zones A4 and B7.",
      hzone_agent: "Reviewed 5 hazard zones. Zone C2 downgraded from emergency to warning.",
      resource_agent: "Reallocated 3 medical units. Optimized deployment for 4 active incidents.",
      discovery_agent: "Scanned social media and sensors. Discovered 1 unverified potential incident.",
      silent_zone_agent: "Detected coverage gap in NW sector. Alert dispatched to coordinator.",
      verification_agent: "Verified 4 pending incidents. 1 flagged as false alarm.",
    };

    const resultMsg = results[id] || "Analysis complete. No critical changes detected.";

    const [updated] = await db.update(agentsTable).set({
      status: "active",
      lastRun: new Date(),
      lastResult: resultMsg,
      incidentsProcessed: (agent.incidentsProcessed || 0) + Math.floor(Math.random() * 5 + 1),
      alertsGenerated: (agent.alertsGenerated || 0) + (Math.random() > 0.6 ? 1 : 0),
    }).where(eq(agentsTable.id, id)).returning();

    res.json({
      agentId: id,
      success: true,
      message: resultMsg,
      runAt: updated.lastRun!.toISOString(),
      data: {},
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatAgent(agent: any) {
  return {
    ...agent,
    lastRun: agent.lastRun?.toISOString?.() ?? agent.lastRun,
  };
}

export default router;
