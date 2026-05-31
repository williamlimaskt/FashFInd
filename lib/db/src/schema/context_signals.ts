import { pgTable, text, uuid, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contextSignalsTable = pgTable("context_signals", {
  id: uuid("id").primaryKey().defaultRandom(),
  source: text("source").notNull(),
  contextType: text("context_type").notNull(),
  region: text("region").notNull().default("brasil"),
  label: text("label").notNull(),
  value: real("value").notNull(),
  unit: text("unit").notNull().default("raw"),
  rawPayloadJson: jsonb("raw_payload_json"),
  collectedAt: timestamp("collected_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContextSignalSchema = createInsertSchema(contextSignalsTable).omit({ id: true, createdAt: true });
export type InsertContextSignal = z.infer<typeof insertContextSignalSchema>;
export type ContextSignal = typeof contextSignalsTable.$inferSelect;
