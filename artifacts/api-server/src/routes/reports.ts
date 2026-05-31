import { Router } from "express";
import { db } from "@workspace/db";
import { reportsTable, insightsTable, trendTopicsTable } from "@workspace/db";
import { eq, inArray, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const createReportSchema = z.object({
  title: z.string().min(1),
  segment: z.string().optional().default("feminino"),
  region: z.string().optional().default("brasil"),
  insightIds: z.array(z.string().uuid()).optional().default([]),
});

router.post("/", async (req, res) => {
  const parsed = createReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { title, segment, region, insightIds } = parsed.data;
  try {
    let insights: (typeof insightsTable.$inferSelect)[] = [];
    if (insightIds.length > 0) {
      insights = await db.select().from(insightsTable).where(inArray(insightsTable.id, insightIds));
    } else {
      insights = await db.select().from(insightsTable).orderBy(desc(insightsTable.createdAt)).limit(5);
    }
    const trends = await db.select().from(trendTopicsTable).orderBy(desc(trendTopicsTable.signalScore)).limit(4);
    const now = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

    let md = `# Relatório FashFind — ${title}\n\n`;
    md += `**Segmento:** ${segment}  \n**Região:** ${region}  \n**Data:** ${now}\n\n---\n\n`;
    md += `## Tendências em Destaque\n\n`;
    for (const t of trends) {
      md += `### ${t.name}\n`;
      md += `- **Categoria:** ${t.category}\n`;
      md += `- **Atributo:** ${t.attribute}\n`;
      md += `- **Força do sinal:** ${t.signalScore}/100\n`;
      md += `- **Variação:** ${t.deltaPercent > 0 ? "+" : ""}${t.deltaPercent}%\n`;
      md += `- **Maturidade:** ${t.maturity}\n`;
      md += `- **Região:** ${t.region}\n`;
      md += `- **Canal:** ${t.channel}\n`;
      if (t.note) md += `\n> ${t.note}\n`;
      md += "\n";
    }
    md += `---\n\n## Insights Recentes\n\n`;
    for (const ins of insights) {
      md += `### [${ins.tag.toUpperCase()}] ${ins.title}\n\n`;
      md += `${ins.body}\n\n`;
      if (ins.whatIsHappening) md += `**O que está acontecendo:** ${ins.whatIsHappening}\n\n`;
      if (ins.whereItAppears) md += `**Onde aparece:** ${ins.whereItAppears}\n\n`;
      if (ins.consumerBehavior) md += `**Comportamento do consumidor:** ${ins.consumerBehavior}\n\n`;
      if (ins.whyItMightBeHappening) md += `**Por que pode estar acontecendo:** ${ins.whyItMightBeHappening}\n\n`;
      if (ins.suggestedActions && (ins.suggestedActions as string[]).length > 0) {
        md += `**Ações sugeridas:**\n`;
        for (const a of ins.suggestedActions as string[]) md += `- ${a}\n`;
        md += "\n";
      }
      if (ins.sources && (ins.sources as string[]).length > 0) {
        md += `**Fontes:** ${(ins.sources as string[]).join(", ")}\n\n`;
      }
      md += `**Confiança:** ${ins.confidenceScore ?? 0}%\n\n---\n\n`;
    }
    md += `*Relatório gerado automaticamente pelo FashFind. Os insights são orientações qualitativas e não representam previsões de venda.*\n`;

    const [saved] = await db.insert(reportsTable).values({
      title,
      segment,
      region,
      markdownContent: md,
      insightIds: insights.map(i => i.id),
    }).returning();
    res.json({ report: saved, markdown: md });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao gerar relatório" });
  }
});

router.get("/", async (req, res) => {
  try {
    const reports = await db.select().from(reportsTable).orderBy(desc(reportsTable.createdAt)).limit(20);
    res.json({ reports });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao carregar relatórios" });
  }
});

export default router;
