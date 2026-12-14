export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

export type ProductsPage = {
  items: Product[];
  page: number;
  hasMore: boolean;
  total: number;
};

export type FetchProductsPageParams = Pick<ProductsQuery, 'category' | 'page'>;

export type ProductsQuery = {
  category?: string;
  page: number;
  limit: number;
};

export type ParseProductsQueryResult = { ok: true; query: ProductsQuery } | { ok: false; error: string };
