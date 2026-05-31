import { Router } from "express";
import { db } from "@workspace/db";
import { trendTopicsTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const filterSchema = z.object({
  segment: z.string().optional(),
  region: z.string().optional(),
  maturity: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
});

router.get("/", async (req, res) => {
  const parsed = filterSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { segment, region, maturity, limit } = parsed.data;
  try {
    let query = db.select().from(trendTopicsTable).$dynamic();
    if (segment) query = query.where(eq(trendTopicsTable.segment, segment));
    if (region) query = query.where(eq(trendTopicsTable.region, region));
    if (maturity) query = query.where(eq(trendTopicsTable.maturity, maturity));
    const trends = await query.orderBy(desc(trendTopicsTable.signalScore)).limit(limit);
    res.json({ trends, total: trends.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao carregar tendências" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [trend] = await db.select().from(trendTopicsTable).where(eq(trendTopicsTable.id, req.params.id));
    if (!trend) {
      res.status(404).json({ error: "Tendência não encontrada" });
      return;
    }
    res.json(trend);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao carregar tendência" });
  }
});

export default router;
