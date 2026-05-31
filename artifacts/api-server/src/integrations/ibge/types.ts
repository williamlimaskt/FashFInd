export interface IbgePopulacaoResult {
  localidade: string;
  variavel: string;
  resultados: Array<{
    series: Array<{
      localidade: { nome: string };
      serie: Record<string, string>;
    }>;
  }>;
}

export interface IbgeRegionData {
  regiao: string;
  populacao: number;
  rendimento?: number;
}
