import type { ReactNode } from 'react';
import type { Product, ProductsPage } from '@/lib/types';
import type { BannerConfig } from './banner/types';

export type ProductTileProps = { product: Product };

export type ProductGridProps = { children: ReactNode; 'data-testid'?: string };

export type CategoryFilterProps = {
  categories: string[];
  value?: string;
  onChange: (category?: string) => void;
};

export type ProductListingProps = {
  categories: string[];
  initialCategory?: string;
  initialPage: ProductsPage;
  /** Banners to show in the grid. Defaults to `src/config/banners.ts`. */
  bannerConfig?: BannerConfig[];
};
