import { pgTable, serial, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const hazardZonesTable = pgTable("hazard_zones", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  level: text("level").notNull().default("watch"),
  centerLat: real("center_lat").notNull(),
  centerLng: real("center_lng").notNull(),
  radiusKm: real("radius_km").notNull(),
  active: boolean("active").notNull().default(true),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertHazardZoneSchema = createInsertSchema(hazardZonesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertHazardZone = z.infer<typeof insertHazardZoneSchema>;
export type HazardZone = typeof hazardZonesTable.$inferSelect;
