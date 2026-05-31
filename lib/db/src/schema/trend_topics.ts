import { pgTable, text, uuid, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const trendTopicsTable = pgTable("trend_topics", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  attribute: text("attribute").notNull(),
  segment: text("segment").notNull().default("feminino"),
  region: text("region").notNull().default("brasil"),
  channel: text("channel").notNull().default("geral"),
  maturity: text("maturity").notNull().default("emergente"),
  signalScore: integer("signal_score").notNull().default(0),
  deltaPercent: integer("delta_percent").notNull().default(0),
  confidenceScore: integer("confidence_score").notNull().default(0),
  sparkData: jsonb("spark_data").$type<number[]>().notNull().default([]),
  sources: jsonb("sources").$type<string[]>().notNull().default([]),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTrendTopicSchema = createInsertSchema(trendTopicsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTrendTopic = z.infer<typeof insertTrendTopicSchema>;
export type TrendTopic = typeof trendTopicsTable.$inferSelect;
