import { db } from "@workspace/db";
import { externalSignalsTable } from "@workspace/db";
import type { MercadoLivreSearchResult } from "./types.js";
import { mapToExternalSignal } from "./mapper.js";

export async function ingestMercadoLivre(keyword: string, region: string): Promise<number> {
  const encoded = encodeURIComponent(keyword);
  const url = `https://api.mercadolibre.com/sites/MLB/search?q=${encoded}&limit=20`;

  const res = await fetch(url, {
    headers: { "User-Agent": "FashFind/1.0" },
  });
  if (!res.ok) throw new Error(`Mercado Livre HTTP ${res.status}`);
  const data = (await res.json()) as MercadoLivreSearchResult;

  const signals = mapToExternalSignal(data, keyword, region);
  const rows = signals.map(s => ({
    ...s,
    rawPayloadJson: {
      query: data.query,
      total: data.paging.total,
      first_items: data.results.slice(0, 3).map(r => ({
        title: r.title,
        price: r.price,
        sold_quantity: r.sold_quantity,
      })),
    } as Record<string, unknown>,
    collectedAt: new Date(),
  }));

  await db.insert(externalSignalsTable).values(rows);
  return rows.length;
}
