import { pgTable, serial, text, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const incidentTypeEnum = pgEnum("incident_type", ["fire", "flood", "earthquake", "medical", "chemical", "infrastructure", "other"]);
export const incidentSeverityEnum = pgEnum("incident_severity", ["low", "medium", "high", "critical"]);
export const incidentStatusEnum = pgEnum("incident_status", ["pending", "verified", "active", "resolved", "false_alarm"]);

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: incidentTypeEnum("type").notNull().default("other"),
  severity: incidentSeverityEnum("severity").notNull().default("medium"),
  status: incidentStatusEnum("status").notNull().default("pending"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  address: text("address").notNull(),
  reportedBy: text("reported_by").notNull(),
  affectedCount: integer("affected_count"),
  priorityScore: real("priority_score"),
  assignedResources: text("assigned_resources").array().default([]),
  mediaUrls: text("media_urls").array().default([]),
  mediaTypes: text("media_types").array().default([]),
  reportedAt: timestamp("reported_at").defaultNow().notNull(),
  verifiedAt: timestamp("verified_at"),
  resolvedAt: timestamp("resolved_at"),
});

export const insertIncidentSchema = createInsertSchema(incidentsTable).omit({ id: true, reportedAt: true, verifiedAt: true, resolvedAt: true });
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidentsTable.$inferSelect;

export const incidentMediaTable = pgTable("incident_media", {
  id: serial("id").primaryKey(),
  incidentId: integer("incident_id").notNull(),
  url: text("url").notNull(),
  mediaType: text("media_type").notNull(),
  caption: text("caption"),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export type IncidentMedia = typeof incidentMediaTable.$inferSelect;
