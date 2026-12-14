import { ProductTile } from '../ProductTile';
import { Banner } from './Banner';
import { type GridItemsProps, GridItemKind } from './types';

export const GridItems = ({ items }: GridItemsProps) => (
  <>
    {items.map((item) =>
      item.kind === GridItemKind.Product ? (
        <ProductTile key={item.product.id} product={item.product} />
      ) : (
        <Banner key={item.key} config={item.config} />
      ),
    )}
  </>
);
