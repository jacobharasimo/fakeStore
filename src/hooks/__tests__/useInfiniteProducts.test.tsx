import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { paginateProducts } from '@/lib/paginateProducts';
import type { ProductsPage } from '@/lib/types';
import { makeProduct, makeProducts } from '@/__tests__/fixtures';
import { createQueryWrapper } from '@/__tests__/queryWrapper';
import { server } from '@/__tests__/server';
import { useInfiniteProducts } from '../useInfiniteProducts';

const catalog = makeProducts(20);

const serveCatalog = (products = catalog) => {
  const requests: URL[] = [];
  server.use(
    http.get('*/api/products', ({ request }) => {
      const url = new URL(request.url);
      requests.push(url);
      return HttpResponse.json(
        paginateProducts(products, {
          category: url.searchParams.get('category') ?? undefined,
          page: Number(url.searchParams.get('page')),
          limit: Number(url.searchParams.get('limit')),
        }),
      );
    }),
  );
  return requests;
};

const firstPage = paginateProducts(catalog, { page: 1, limit: 8 });
const render = (props: Parameters<typeof useInfiniteProducts>[0]) =>
  renderHook((p) => useInfiniteProducts(p), { initialProps: props, wrapper: createQueryWrapper() });

describe('useInfiniteProducts', () => {
  it('uses the server-provided first page without requesting it again', async () => {
    const requests = serveCatalog();
    const { result } = render({ category: undefined, initial: { category: undefined, page: firstPage } });

    expect(result.current.products).toHaveLength(8);
    expect(result.current.hasNextPage).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(requests).toHaveLength(0);
  });

  it('loads the first page itself when there is no initial data', async () => {
    serveCatalog();
    const { result } = render({ category: undefined });
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.products).toHaveLength(8));
  });

  it('appends the next page', async () => {
    serveCatalog();
    const { result } = render({ category: undefined, initial: { category: undefined, page: firstPage } });

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.products.map((p) => p.id)).toEqual(catalog.slice(0, 16).map((p) => p.id)));
  });

  it('never returns duplicate products when pages overlap', async () => {
    const overlapping: ProductsPage = { items: [makeProduct(8), makeProduct(9)], page: 2, hasMore: false, total: 10 };
    server.use(http.get('*/api/products', () => HttpResponse.json(overlapping)));
    const { result } = render({ category: undefined, initial: { category: undefined, page: firstPage } });

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.products).toHaveLength(9));
    const ids = result.current.products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('reports no next page once everything is loaded', async () => {
    serveCatalog();
    const { result } = render({ category: undefined, initial: { category: undefined, page: firstPage } });

    await act(() => result.current.fetchNextPage());
    await waitFor(() => expect(result.current.products).toHaveLength(16));
    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.products).toHaveLength(20));
    expect(result.current.hasNextPage).toBe(false);
  });

  it('starts over from page 1 when the category changes', async () => {
    const mixed = [...makeProducts(10), ...makeProducts(3).map((p) => ({ ...p, id: p.id + 100, category: 'jewelery' }))];
    const requests = serveCatalog(mixed);
    const { result, rerender } = render({
      category: undefined,
      initial: { category: undefined, page: paginateProducts(mixed, { page: 1, limit: 8 }) },
    });

    rerender({ category: 'jewelery', initial: { category: undefined, page: firstPage } });

    await waitFor(() => expect(result.current.products.map((p) => p.id)).toEqual([101, 102, 103]));
    expect(requests.at(-1)?.searchParams.get('category')).toBe('jewelery');
    expect(requests.at(-1)?.searchParams.get('page')).toBe('1');
    expect(result.current.hasNextPage).toBe(false);
  });

  it('exposes an error when the request fails', async () => {
    server.use(http.get('*/api/products', () => new HttpResponse(null, { status: 502 })));
    const { result } = render({ category: undefined });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
