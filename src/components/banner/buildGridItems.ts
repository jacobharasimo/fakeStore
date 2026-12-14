import { type BuildGridItemsParams, type GridItem, GridItemKind } from './types';

/**
 * Merges products and configured banners into one ordered list for the grid.
 * A banner goes after `afterRow` full rows (`afterRow * columns` products). If fewer products are
 * loaded it waits while more pages remain; once the list is complete it goes at the end, unless the
 * banner sets `showIfRowMissing: false`, in which case it is left out.
 */
export const buildGridItems = ({ products, config, columns, listComplete }: BuildGridItemsParams): GridItem[] => {
  if (products.length === 0) return [];

  const banners = config
    .map((entry, index) => ({ config: entry, key: `banner-${index}`, position: entry.afterRow * columns }))
    .filter(({ position, config: { showIfRowMissing = true } }) =>
      position <= products.length || (listComplete && showIfRowMissing),
    )
    .map((banner) => ({ ...banner, position: Math.min(banner.position, products.length) }))
    .sort((a, b) => a.position - b.position);

  const bannerItems = (position: number): GridItem[] =>
    banners
      .filter((banner) => banner.position === position)
      .map(({ key, config: bannerConfig }) => ({ kind: GridItemKind.Banner, key, config: bannerConfig }));

  return [
    ...products.flatMap((product, index): GridItem[] => [
      ...bannerItems(index),
      { kind: GridItemKind.Product, product },
    ]),
    ...bannerItems(products.length),
  ];
};
