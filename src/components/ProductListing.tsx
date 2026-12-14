'use client';

import { Alert, Box, Button, Container, Skeleton, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { bannerConfig as defaultBannerConfig } from '@/config/banners';
import { useCategoryParam } from '@/hooks/useCategoryParam';
import { useGridColumns } from '@/hooks/useGridColumns';
import { useInfiniteProducts } from '@/hooks/useInfiniteProducts';
import { PAGE_SIZE } from '@/lib/constants';
import { GridItems } from './banner/GridItems';
import { buildGridItems } from './banner/buildGridItems';
import { CategoryFilter } from './CategoryFilter';
import { ProductGrid } from './ProductGrid';
import type { ProductListingProps } from './types';

export const ProductListing = ({
  categories,
  initialCategory,
  initialPage,
  bannerConfig = defaultBannerConfig,
}: ProductListingProps) => {
  const [category, setCategory] = useCategoryParam(categories, initialCategory);
  const { products, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    useInfiniteProducts({ category, initial: { category: initialCategory, page: initialPage } });

  const columns = useGridColumns();
  const gridItems = buildGridItems({ products, config: bannerConfig, columns, listComplete: !hasNextPage });

  const { ref: endRef, inView } = useInView({ rootMargin: '300px' });
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && !isError) fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, isError, fetchNextPage]);

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Products
        </Typography>
        <CategoryFilter categories={categories} value={category} onChange={setCategory} />

        {isLoading && (
          <ProductGrid data-testid="products-loading">
            {Array.from({ length: PAGE_SIZE }, (_, i) => (
              <Skeleton key={i} variant="rounded" height={380} />
            ))}
          </ProductGrid>
        )}

        {products.length > 0 && (
          <ProductGrid>
            <GridItems items={gridItems} />
          </ProductGrid>
        )}

        {isError && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => refetch()}>
                Retry
              </Button>
            }
          >
            Something went wrong loading products.
          </Alert>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <Typography color="text.secondary">No products found.</Typography>
        )}

        {products.length > 0 && hasNextPage && <Box ref={endRef} sx={{ height: 1 }} />}
        {isFetchingNextPage && <Skeleton variant="rounded" height={48} />}
        {products.length > 0 && !hasNextPage && (
          <Typography color="text.secondary" align="center">
            You&apos;ve reached the end.
          </Typography>
        )}
      </Stack>
    </Container>
  );
};
