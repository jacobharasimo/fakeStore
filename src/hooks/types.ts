import type { ProductsPage } from '@/lib/types';

export type UseInfiniteProductsOptions = {
  category?: string;
  /** First page rendered on the server; only used when it was loaded for the same category. */
  initial?: { category?: string; page: ProductsPage };
};
