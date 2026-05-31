import { db } from "@workspace/db";
import { contextSignalsTable } from "@workspace/db";
import type { OpenMeteoCoord, OpenMeteoResponse } from "./types.js";
import { mapToContextSignal } from "./mapper.js";

const COORDS: Record<string, OpenMeteoCoord> = {
  brasil: { name: "São Paulo", lat: -23.5505, lon: -46.6333, region: "sudeste" },
  sudeste: { name: "São Paulo", lat: -23.5505, lon: -46.6333, region: "sudeste" },
  sul: { name: "Porto Alegre", lat: -30.0346, lon: -51.2177, region: "sul" },
  nordeste: { name: "Recife", lat: -8.0476, lon: -34.877, region: "nordeste" },
  "centro-oeste": { name: "Brasília", lat: -15.7801, lon: -47.9292, region: "centro-oeste" },
  norte: { name: "Belém", lat: -1.4558, lon: -48.5044, region: "norte" },
};

export async function ingestOpenMeteo(region: string): Promise<number> {
  const coord = COORDS[region.toLowerCase()] ?? COORDS["brasil"];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=America%2FSao_Paulo&forecast_days=1`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data = (await res.json()) as OpenMeteoResponse;

  const signals = mapToContextSignal(data, coord.region);
  const rows = signals.map(s => ({
    ...s,
    rawPayloadJson: data as unknown as Record<string, unknown>,
    collectedAt: new Date(),
  }));

  await db.insert(contextSignalsTable).values(rows);
  return rows.length;
}
