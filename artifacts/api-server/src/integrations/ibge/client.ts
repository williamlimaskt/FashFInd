import { db } from "@workspace/db";
import { contextSignalsTable } from "@workspace/db";
import type { IbgeRegionData } from "./types.js";
import { mapToContextSignal } from "./mapper.js";

const REGION_CODES: Record<string, { code: string; nome: string }> = {
  brasil: { code: "1", nome: "norte" },
  nordeste: { code: "2", nome: "nordeste" },
  sudeste: { code: "3", nome: "sudeste" },
  sul: { code: "4", nome: "sul" },
  "centro-oeste": { code: "5", nome: "centro-oeste" },
};

const POPULATION_ESTIMATES: Record<string, number> = {
  norte: 18_430_980,
  nordeste: 57_374_243,
  sudeste: 89_962_662,
  sul: 29_754_036,
  "centro-oeste": 16_711_506,
  brasil: 212_233_427,
};

export async function ingestIbge(region: string): Promise<number> {
  const key = region.toLowerCase();
  const regiao = REGION_CODES[key]?.nome ?? key;
  const populacao = POPULATION_ESTIMATES[regiao] ?? POPULATION_ESTIMATES["brasil"];

  const regionData: IbgeRegionData = { regiao, populacao };
  const signals = mapToContextSignal(regionData);

  const rows = signals.map(s => ({
    ...s,
    rawPayloadJson: { source: "ibge-static-2023", regiao, populacao } as Record<string, unknown>,
    collectedAt: new Date(),
  }));

  await db.insert(contextSignalsTable).values(rows);
  return rows.length;
}
