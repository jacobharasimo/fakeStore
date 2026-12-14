import { http, HttpResponse } from 'msw';
import { server } from '@/__tests__/server';
import { GET } from '../route';

describe('GET /api/categories', () => {
  it('returns the category list', async () => {
    server.use(
      http.get('https://fakestoreapi.com/products/categories', () => HttpResponse.json(['a', 'b'])),
    );
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(['a', 'b']);
  });

  it('responds 502 when Fake Store fails', async () => {
    server.use(
      http.get('https://fakestoreapi.com/products/categories', () => new HttpResponse(null, { status: 500 })),
    );
    expect((await GET()).status).toBe(502);
  });
});
