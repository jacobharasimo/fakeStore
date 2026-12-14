import { http, HttpResponse } from 'msw';
import { makeProducts } from '@/__tests__/fixtures';
import { server } from '@/__tests__/server';
import { fetchAllProducts, fetchCategories } from '../fakeStoreClient';

describe('fakeStoreClient', () => {
  it('fetches all products', async () => {
    const products = makeProducts(3);
    server.use(http.get('https://fakestoreapi.com/products', () => HttpResponse.json(products)));
    await expect(fetchAllProducts()).resolves.toEqual(products);
  });

  it('fetches categories', async () => {
    server.use(
      http.get('https://fakestoreapi.com/products/categories', () => HttpResponse.json(['a', 'b'])),
    );
    await expect(fetchCategories()).resolves.toEqual(['a', 'b']);
  });

  it('throws when the upstream responds with an error status', async () => {
    server.use(http.get('https://fakestoreapi.com/products', () => new HttpResponse(null, { status: 503 })));
    await expect(fetchAllProducts()).rejects.toThrow(/503/);
  });
});
