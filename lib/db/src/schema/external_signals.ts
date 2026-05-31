import { pgTable, text, uuid, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const externalSignalsTable = pgTable("external_signals", {
  id: uuid("id").primaryKey().defaultRandom(),
  source: text("source").notNull(),
  signalType: text("signal_type").notNull(),
  keyword: text("keyword").notNull(),
  region: text("region").notNull().default("brasil"),
  value: real("value").notNull(),
  unit: text("unit").notNull().default("score"),
  rawPayloadJson: jsonb("raw_payload_json"),
  collectedAt: timestamp("collected_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertExternalSignalSchema = createInsertSchema(externalSignalsTable).omit({ id: true, createdAt: true });
export type InsertExternalSignal = z.infer<typeof insertExternalSignalSchema>;
export type ExternalSignal = typeof externalSignalsTable.$inferSelect;
