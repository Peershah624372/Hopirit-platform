import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agentsTable = pgTable("agents", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("active"),
  lastRun: timestamp("last_run"),
  lastResult: text("last_result"),
  incidentsProcessed: integer("incidents_processed").notNull().default(0),
  alertsGenerated: integer("alerts_generated").notNull().default(0),
});

export const insertAgentSchema = createInsertSchema(agentsTable);
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agentsTable.$inferSelect;
