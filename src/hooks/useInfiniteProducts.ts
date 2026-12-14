import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchProductsPage } from '@/lib/productsApi';
import type { Product } from '@/lib/types';
import type { UseInfiniteProductsOptions } from './types';

const FIVE_MINUTES = 5 * 60 * 1000;

const uniqueById = (products: Product[]): Product[] => [...new Map(products.map((p) => [p.id, p])).values()];

export const useInfiniteProducts = ({ category, initial }: UseInfiniteProductsOptions) => {
  const query = useInfiniteQuery({
    queryKey: ['products', category ?? null],
    queryFn: ({ pageParam }) => fetchProductsPage({ category, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    initialData: initial && initial.category === category ? { pages: [initial.page], pageParams: [1] } : undefined,
    staleTime: FIVE_MINUTES,
    select: (data) => uniqueById(data.pages.flatMap((page) => page.items)),
  });

  return {
    products: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
};
