import { pgTable, text, uuid, real, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const salesEventsTable = pgTable("sales_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id"),
  productName: text("product_name").notNull(),
  category: text("category").notNull(),
  region: text("region").notNull().default("brasil"),
  channel: text("channel").notNull().default("geral"),
  quantitySold: integer("quantity_sold").notNull().default(0),
  revenueReais: real("revenue_reais").notNull().default(0),
  eventDate: timestamp("event_date").notNull(),
  rawPayloadJson: jsonb("raw_payload_json"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSalesEventSchema = createInsertSchema(salesEventsTable).omit({ id: true, createdAt: true });
export type InsertSalesEvent = z.infer<typeof insertSalesEventSchema>;
export type SalesEvent = typeof salesEventsTable.$inferSelect;
