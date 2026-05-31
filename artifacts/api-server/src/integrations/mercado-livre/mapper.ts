import type { MercadoLivreSearchResult } from "./types.js";

export function mapToExternalSignal(data: MercadoLivreSearchResult, keyword: string, region: string) {
  const total = data.paging.total;
  const avgPrice = data.results.length > 0
    ? data.results.reduce((sum, r) => sum + r.price, 0) / data.results.length
    : 0;
  const totalSold = data.results.reduce((sum, r) => sum + (r.sold_quantity ?? 0), 0);
  const demandScore = normalizeDemand(total, totalSold);

  return [
    {
      source: "mercado-livre",
      signalType: "marketplace_listings",
      keyword,
      region,
      value: total,
      unit: "listings",
    },
    {
      source: "mercado-livre",
      signalType: "marketplace_avg_price",
      keyword,
      region,
      value: Math.round(avgPrice * 100) / 100,
      unit: "reais",
    },
    {
      source: "mercado-livre",
      signalType: "marketplace_demand_score",
      keyword,
      region,
      value: demandScore,
      unit: "score",
    },
  ];
}

function normalizeDemand(total: number, sold: number): number {
  const listingScore = Math.min(50, Math.round((total / 10000) * 50));
  const soldScore = Math.min(50, Math.round((sold / 500) * 50));
  return listingScore + soldScore;
}
