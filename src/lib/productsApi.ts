import { PAGE_SIZE } from './constants';
import type { FetchProductsPageParams, ProductsPage } from './types';

export const fetchProductsPage = async ({ category, page }: FetchProductsPageParams): Promise<ProductsPage> => {
  const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (category) params.set('category', category);

  const response = await fetch(`/api/products?${params}`);
  if (!response.ok) throw new Error(`Failed to load products (${response.status})`);
  return (await response.json()) as ProductsPage;
};
