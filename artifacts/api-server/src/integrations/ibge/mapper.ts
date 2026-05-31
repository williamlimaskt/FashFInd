import type { IbgeRegionData } from "./types.js";

export function mapToContextSignal(data: IbgeRegionData) {
  const popScore = normalizePopulation(data.populacao);
  return [
    {
      source: "ibge",
      contextType: "population",
      region: data.regiao,
      label: `População estimada — ${data.regiao}`,
      value: data.populacao,
      unit: "pessoas",
    },
    {
      source: "ibge",
      contextType: "market_size_score",
      region: data.regiao,
      label: `Score de tamanho de mercado — ${data.regiao}`,
      value: popScore,
      unit: "score",
    },
  ];
}

function normalizePopulation(pop: number): number {
  const MAX_POP = 45_000_000;
  return Math.min(100, Math.round((pop / MAX_POP) * 100));
}
