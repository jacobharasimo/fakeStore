import { http, HttpResponse } from 'msw';
import { makeProduct, makeProducts } from '@/__tests__/fixtures';
import { server } from '@/__tests__/server';
import { GET } from '../route';

const upstream = (products = makeProducts(20)) =>
  server.use(http.get('https://fakestoreapi.com/products', () => HttpResponse.json(products)));

const call = (query = '') => GET(new Request(`http://localhost/api/products${query}`));

describe('GET /api/products', () => {
  it('returns the first page of 8 by default', async () => {
    upstream();
    const response = await call();
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.items.map((p: { id: number }) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(body).toMatchObject({ page: 1, hasMore: true, total: 20 });
  });

  it('returns the requested page', async () => {
    upstream();
    const body = await (await call('?page=3')).json();
    expect(body.items).toHaveLength(4);
    expect(body.hasMore).toBe(false);
  });

  it('filters by category', async () => {
    upstream([makeProduct(1, { category: 'jewelery' }), makeProduct(2), makeProduct(3, { category: 'jewelery' })]);
    const body = await (await call('?category=jewelery')).json();
    expect(body.items.map((p: { id: number }) => p.id)).toEqual([1, 3]);
    expect(body.total).toBe(2);
  });

  it.each(['?page=0', '?page=abc', '?page=1.5', '?limit=0', '?limit=51', '?limit=x'])(
    'responds 400 for invalid params %s',
    async (query) => {
      upstream();
      const response = await call(query);
      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty('error');
    },
  );

  it('responds 502 when Fake Store fails', async () => {
    server.use(http.get('https://fakestoreapi.com/products', () => new HttpResponse(null, { status: 500 })));
    const response = await call();
    expect(response.status).toBe(502);
    expect(await response.json()).toHaveProperty('error');
  });
});
