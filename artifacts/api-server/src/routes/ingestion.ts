import { Router } from "express";
import { z } from "zod";
import { ingestOpenMeteo } from "../integrations/open-meteo/client.js";
import { ingestIbge } from "../integrations/ibge/client.js";
import { ingestMercadoLivre } from "../integrations/mercado-livre/client.js";

const router = Router();

const openMeteoSchema = z.object({
  region: z.string().optional().default("brasil"),
});

router.post("/open-meteo", async (req, res) => {
  const parsed = openMeteoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const result = await ingestOpenMeteo(parsed.data.region);
    res.json({ message: "Open-Meteo ingestão concluída", saved: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao ingerir dados do Open-Meteo" });
  }
});

const ibgeSchema = z.object({
  region: z.string().optional().default("brasil"),
});

router.post("/ibge", async (req, res) => {
  const parsed = ibgeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const result = await ingestIbge(parsed.data.region);
    res.json({ message: "IBGE ingestão concluída", saved: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao ingerir dados do IBGE" });
  }
});

const mlSchema = z.object({
  keyword: z.string().optional().default("vestido linho"),
  region: z.string().optional().default("brasil"),
});

router.post("/mercado-livre", async (req, res) => {
  const parsed = mlSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const result = await ingestMercadoLivre(parsed.data.keyword, parsed.data.region);
    res.json({ message: "Mercado Livre ingestão concluída", saved: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao ingerir dados do Mercado Livre" });
  }
});

export default router;
