import { makeProduct, makeProducts } from '@/__tests__/fixtures';
import { paginateProducts } from '../paginateProducts';

describe('paginateProducts', () => {
  const all = makeProducts(20);

  it('returns the first page with hasMore when more products remain', () => {
    const result = paginateProducts(all, { page: 1, limit: 8 });
    expect(result.items.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(result).toMatchObject({ page: 1, hasMore: true, total: 20 });
  });

  it('returns a partial last page with hasMore false', () => {
    const result = paginateProducts(all, { page: 3, limit: 8 });
    expect(result.items.map((p) => p.id)).toEqual([17, 18, 19, 20]);
    expect(result.hasMore).toBe(false);
  });

  it('reports hasMore false when the last page is exactly full', () => {
    const result = paginateProducts(makeProducts(16), { page: 2, limit: 8 });
    expect(result.items).toHaveLength(8);
    expect(result.hasMore).toBe(false);
  });

  it('filters by category and reports the filtered total', () => {
    const mixed = [
      makeProduct(1, { category: 'jewelery' }),
      makeProduct(2, { category: 'electronics' }),
      makeProduct(3, { category: 'jewelery' }),
    ];
    const result = paginateProducts(mixed, { category: 'jewelery', page: 1, limit: 8 });
    expect(result.items.map((p) => p.id)).toEqual([1, 3]);
    expect(result.total).toBe(2);
  });

  it('returns an empty page for an unknown category', () => {
    const result = paginateProducts(all, { category: 'nope', page: 1, limit: 8 });
    expect(result).toMatchObject({ items: [], hasMore: false, total: 0 });
  });

  it('returns an empty page when the page is beyond the end', () => {
    const result = paginateProducts(all, { page: 9, limit: 8 });
    expect(result).toMatchObject({ items: [], hasMore: false, total: 20, page: 9 });
  });
});
