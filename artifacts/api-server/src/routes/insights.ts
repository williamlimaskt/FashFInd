import { Router } from "express";
import { db } from "@workspace/db";
import { insightsTable, trendTopicsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { generateInsight } from "../lib/ai/generateInsight.js";

const router = Router();

const listSchema = z.object({
  tag: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
});

router.get("/", async (req, res) => {
  const parsed = listSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { tag, limit } = parsed.data;
  try {
    let query = db.select().from(insightsTable).$dynamic();
    if (tag) query = query.where(eq(insightsTable.tag, tag));
    const insights = await query.orderBy(desc(insightsTable.createdAt)).limit(limit);
    res.json({ insights, total: insights.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao carregar insights" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [insight] = await db.select().from(insightsTable).where(eq(insightsTable.id, req.params.id));
    if (!insight) {
      res.status(404).json({ error: "Insight não encontrado" });
      return;
    }
    res.json(insight);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao carregar insight" });
  }
});

const generateSchema = z.object({
  trendTopicId: z.string().uuid().optional(),
  segment: z.string().optional().default("feminino"),
  region: z.string().optional().default("brasil"),
});

router.post("/generate", async (req, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { trendTopicId, segment, region } = parsed.data;
  try {
    let trend = null;
    if (trendTopicId) {
      const [t] = await db.select().from(trendTopicsTable).where(eq(trendTopicsTable.id, trendTopicId));
      trend = t ?? null;
    } else {
      const [t] = await db.select().from(trendTopicsTable).orderBy(desc(trendTopicsTable.signalScore)).limit(1);
      trend = t ?? null;
    }
    if (!trend) {
      res.status(404).json({ error: "Nenhuma tendência encontrada para gerar insight" });
      return;
    }
    const result = await generateInsight({ trend, segment, region });
    const [saved] = await db.insert(insightsTable).values({
      trendTopicId: trend.id,
      tag: result.tag,
      title: result.title,
      body: result.body,
      whatIsHappening: result.whatIsHappening,
      whereItAppears: result.whereItAppears,
      consumerBehavior: result.consumerBehavior,
      whyItMightBeHappening: result.whyItMightBeHappening,
      suggestedActions: result.suggestedActions,
      sources: trend.sources,
      confidenceScore: trend.confidenceScore,
      consumptionScore: result.scores?.consumption ?? 0,
      searchScore: result.scores?.search ?? 0,
      socialScore: result.scores?.social ?? 0,
      contextScore: result.scores?.context ?? 0,
      saturationScore: result.scores?.saturation ?? 0,
      generatedByAi: result.generatedByAi,
      validatedByZod: true,
    }).returning();
    res.json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao gerar insight" });
  }
});

export default router;
