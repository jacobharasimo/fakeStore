import { cacheLife } from 'next/cache';
import { fetchAllProducts, fetchCategories } from './fakeStoreClient';
import { paginateProducts } from './paginateProducts';
import type { ProductsPage, ProductsQuery } from './types';

// Only the upstream fetch is cached; filtering and pagination run per request on the cached list.
const getAllProducts = async () => {
  'use cache';
  cacheLife('hours');
  return fetchAllProducts();
};

export const getProductsPage = async (query: ProductsQuery): Promise<ProductsPage> =>
  paginateProducts(await getAllProducts(), query);

export const getCategories = async () => {
  'use cache';
  cacheLife('hours');
  return fetchCategories();
};
