import { render, screen } from '@testing-library/react';
import { makeProduct } from '@/__tests__/fixtures';
import { GridItems } from '../GridItems';
import { BannerType, type GridItem, GridItemKind } from '../types';

describe('GridItems', () => {
  it('renders product tiles and banners in the order given', () => {
    const items: GridItem[] = [
      { kind: GridItemKind.Product, product: makeProduct(1, { title: 'First' }) },
      {
        kind: GridItemKind.Banner,
        key: 'banner-0',
        config: { type: BannerType.Promo, afterRow: 1, props: { title: 'Sale' } },
      },
      { kind: GridItemKind.Product, product: makeProduct(2, { title: 'Second' }) },
    ];

    render(<GridItems items={items} />);

    const headings = screen.getAllByRole('heading').map((heading) => heading.textContent);
    expect(headings).toEqual(['First', 'Sale', 'Second']);
  });
});
