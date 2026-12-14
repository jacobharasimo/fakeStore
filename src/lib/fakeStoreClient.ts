import { FAKE_STORE_BASE_URL } from './constants';
import type { Product } from './types';

const getJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${FAKE_STORE_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`Fake Store request failed: ${response.status} ${path}`);
  }
  return (await response.json()) as T;
};

export const fetchAllProducts = () => getJson<Product[]>('/products');
export const fetchCategories = () => getJson<string[]>('/products/categories');
