import { Container, Skeleton } from '@mui/material';
import { Suspense } from 'react';
import { ProductGrid } from '@/components/ProductGrid';
import { ProductListing } from '@/components/ProductListing';
import { getCategories, getProductsPage } from '@/lib/catalog';
import { PAGE_SIZE } from '@/lib/constants';
import { resolveCategory } from '@/lib/resolveCategory';
import type { ListingProps } from './types';

const Listing = async ({ searchParams }: ListingProps) => {
  const { category: rawCategory } = await searchParams;
  const categories = await getCategories();
  const category = resolveCategory(categories, rawCategory);
  const initialPage = await getProductsPage({ category, page: 1, limit: PAGE_SIZE });

  return <ProductListing categories={categories} initialCategory={category} initialPage={initialPage} />;
};

const ListingFallback = () => (
  <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
    <ProductGrid>
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <Skeleton key={i} variant="rounded" height={380} />
      ))}
    </ProductGrid>
  </Container>
);

const Page = ({ searchParams }: PageProps<'/'>) => (
  <Suspense fallback={<ListingFallback />}>
    <Listing searchParams={searchParams} />
  </Suspense>
);

export default Page;
