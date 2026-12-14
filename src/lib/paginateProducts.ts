import type { Product, ProductsPage, ProductsQuery } from './types';

export const paginateProducts = (all: Product[], { category, page, limit }: ProductsQuery): ProductsPage => {
  const matching = category ? all.filter((p) => p.category === category) : all;
  const start = (page - 1) * limit;
  const items = matching.slice(start, start + limit);
  return { items, page, total: matching.length, hasMore: start + items.length < matching.length };
};
