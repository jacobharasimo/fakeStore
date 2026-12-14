import type { ComponentType } from 'react';
import type { Product } from '@/lib/types';

export enum BannerType {
  Promo = 'promo',
  SectionHeader = 'section-header',
}

export enum GridItemKind {
  Product = 'product',
  Banner = 'banner',
}

export type PromoBannerProps = {
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export type SectionHeaderProps = {
  heading: string;
  subheading?: string;
};

/** Props accepted by each banner type. Add one entry per new BannerType. */
export type BannerPropsMap = {
  [BannerType.Promo]: PromoBannerProps;
  [BannerType.SectionHeader]: SectionHeaderProps;
};

/**
 * One config entry: which banner to render, and after which row of products.
 * `showIfRowMissing` (default true): when the list is complete but has fewer than `afterRow` rows,
 * true shows the banner at the end of the list and false hides it.
 */
export type BannerConfig = {
  [K in BannerType]: { type: K; afterRow: number; showIfRowMissing?: boolean; props: BannerPropsMap[K] };
}[BannerType];

/** Dictionary of banner type to component. TypeScript requires an entry for every BannerType. */
export type BannerRegistry = {
  [K in BannerType]: ComponentType<BannerPropsMap[K]>;
};

export type GridItem =
  | { kind: GridItemKind.Product; product: Product }
  | { kind: GridItemKind.Banner; key: string; config: BannerConfig };

export type BuildGridItemsParams = {
  products: Product[];
  config: BannerConfig[];
  columns: number;
  /** True once every page has been loaded. */
  listComplete: boolean;
};

export type BannerProps = { config: BannerConfig };

export type GridItemsProps = { items: GridItem[] };
