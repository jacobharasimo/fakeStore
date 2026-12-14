import { MAX_PAGE_SIZE, PAGE_SIZE } from './constants';
import type { ParseProductsQueryResult } from './types';

const parseInteger = (value: string | null, fallback: number): number => {
  if (value === null) return fallback;
  return /^\d+$/.test(value) ? Number(value) : NaN;
};

export const parseProductsQuery = (params: URLSearchParams): ParseProductsQueryResult => {
  const page = parseInteger(params.get('page'), 1);
  const limit = parseInteger(params.get('limit'), PAGE_SIZE);

  if (!(page >= 1)) return { ok: false, error: 'page must be a positive integer' };
  if (!(limit >= 1 && limit <= MAX_PAGE_SIZE)) {
    return { ok: false, error: `limit must be an integer between 1 and ${MAX_PAGE_SIZE}` };
  }
  return { ok: true, query: { category: params.get('category') || undefined, page, limit } };
};
