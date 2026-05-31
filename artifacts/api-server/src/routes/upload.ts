import { Router } from "express";
import { db } from "@workspace/db";
import { salesEventsTable } from "@workspace/db";
import { z } from "zod";

const router = Router();

const csvRowSchema = z.object({
  product_name: z.string(),
  category: z.string(),
  region: z.string().optional().default("brasil"),
  channel: z.string().optional().default("geral"),
  quantity_sold: z.coerce.number().int().nonnegative(),
  revenue_reais: z.coerce.number().nonnegative(),
  event_date: z.string().datetime({ offset: true }).or(z.string().date()),
});

router.post("/csv", async (req, res) => {
  const { rows } = req.body as { rows?: unknown[] };
  if (!rows || !Array.isArray(rows)) {
    res.status(400).json({ error: "Envie um array JSON em { rows: [...] }" });
    return;
  }
  const valid: z.infer<typeof csvRowSchema>[] = [];
  const errors: { row: number; error: unknown }[] = [];
  for (let i = 0; i < rows.length; i++) {
    const parsed = csvRowSchema.safeParse(rows[i]);
    if (parsed.success) valid.push(parsed.data);
    else errors.push({ row: i, error: parsed.error.flatten() });
  }
  if (valid.length === 0) {
    res.status(400).json({ error: "Nenhuma linha válida encontrada", errors });
    return;
  }
  try {
    const inserted = await db.insert(salesEventsTable).values(
      valid.map(r => ({
        productName: r.product_name,
        category: r.category,
        region: r.region,
        channel: r.channel,
        quantitySold: r.quantity_sold,
        revenueReais: r.revenue_reais,
        eventDate: new Date(r.event_date),
        rawPayloadJson: r,
      }))
    ).returning();
    res.json({ saved: inserted.length, errors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao salvar eventos de vendas" });
  }
});

export default router;
