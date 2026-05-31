import { pgTable, text, uuid, integer, real, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const insightsTable = pgTable("insights", {
  id: uuid("id").primaryKey().defaultRandom(),
  trendTopicId: uuid("trend_topic_id"),
  tag: text("tag").notNull().default("sinal"),
  title: text("title").notNull(),
  body: text("body").notNull(),
  whatIsHappening: text("what_is_happening"),
  whereItAppears: text("where_it_appears"),
  consumerBehavior: text("consumer_behavior"),
  whyItMightBeHappening: text("why_it_might_be_happening"),
  suggestedActions: jsonb("suggested_actions").$type<string[]>().default([]),
  sources: jsonb("sources").$type<string[]>().default([]),
  consumptionScore: integer("consumption_score").default(0),
  searchScore: integer("search_score").default(0),
  socialScore: integer("social_score").default(0),
  contextScore: integer("context_score").default(0),
  saturationScore: integer("saturation_score").default(0),
  confidenceScore: integer("confidence_score").default(0),
  generatedByAi: boolean("generated_by_ai").default(false),
  validatedByZod: boolean("validated_by_zod").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertInsightSchema = createInsertSchema(insightsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInsight = z.infer<typeof insertInsightSchema>;
export type Insight = typeof insightsTable.$inferSelect;
