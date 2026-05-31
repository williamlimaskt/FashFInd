import { Router } from "express";
import { db } from "@workspace/db";
import { trendTopicsTable, insightsTable, externalSignalsTable, contextSignalsTable } from "@workspace/db";
import { sql, count } from "drizzle-orm";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const [trendCount] = await db.select({ count: count() }).from(trendTopicsTable);
    const [insightCount] = await db.select({ count: count() }).from(insightsTable);
    const [signalCount] = await db.select({ count: count() }).from(externalSignalsTable);
    const [contextCount] = await db.select({ count: count() }).from(contextSignalsTable);

    const trends = await db.select().from(trendTopicsTable).limit(4).orderBy(sql`${trendTopicsTable.signalScore} DESC`);

    const avgConfidence = trends.length > 0
      ? Math.round(trends.reduce((acc, t) => acc + t.confidenceScore, 0) / trends.length)
      : 0;

    res.json({
      totalSignals: (signalCount.count ?? 0) + (contextCount.count ?? 0),
      activeTrends: trendCount.count ?? 0,
      insights: insightCount.count ?? 0,
      averageConfidence: avgConfidence,
      topTrends: trends.map(t => ({
        id: t.id,
        name: t.name,
        category: t.category,
        attribute: t.attribute,
        signalScore: t.signalScore,
        deltaPercent: t.deltaPercent,
        maturity: t.maturity,
        region: t.region,
        channel: t.channel,
        confidenceScore: t.confidenceScore,
        sparkData: t.sparkData,
        note: t.note,
        sources: t.sources,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao carregar resumo do dashboard" });
  }
});

export default router;
