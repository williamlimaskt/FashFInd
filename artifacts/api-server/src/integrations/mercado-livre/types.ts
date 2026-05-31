export interface MercadoLivreSearchResult {
  query: string;
  results: MercadoLivreItem[];
  paging: {
    total: number;
    offset: number;
    limit: number;
  };
}

export interface MercadoLivreItem {
  id: string;
  title: string;
  price: number;
  currency_id: string;
  available_quantity: number;
  sold_quantity: number;
  condition: string;
  listing_type_id: string;
  thumbnail: string;
}
