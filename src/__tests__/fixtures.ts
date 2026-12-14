import type { Product } from '@/lib/types';

export const makeProduct = (id: number, overrides: Partial<Product> = {}): Product => ({
  id,
  title: `Product ${id}`,
  price: 10 + id,
  description: `Description ${id}`,
  category: 'electronics',
  image: `https://fakestoreapi.com/img/${id}.png`,
  rating: { rate: 4, count: 10 },
  ...overrides,
});

export const makeProducts = (count: number, overrides: Partial<Product> = {}): Product[] =>
  Array.from({ length: count }, (_, i) => makeProduct(i + 1, overrides));
