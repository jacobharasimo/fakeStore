import { makeProducts } from '@/__tests__/fixtures';
import { buildGridItems } from '../buildGridItems';
import { type BannerConfig, BannerType, type GridItem, GridItemKind } from '../types';

const sectionHeader = (afterRow: number, showIfRowMissing?: boolean): BannerConfig => ({
  type: BannerType.SectionHeader,
  afterRow,
  showIfRowMissing,
  props: { heading: 'Header' },
});

const promo = (afterRow: number): BannerConfig => ({
  type: BannerType.Promo,
  afterRow,
  props: { title: 'Promo' },
});

/** Compact view of the output: product ids as numbers, banners as their key (`banner-<config index>`). */
const summarize = (items: GridItem[]) =>
  items.map((item) => (item.kind === GridItemKind.Product ? item.product.id : item.key));

const build = (overrides: Partial<Parameters<typeof buildGridItems>[0]> = {}) =>
  buildGridItems({ products: makeProducts(10), config: [promo(2)], columns: 4, listComplete: true, ...overrides });

describe('buildGridItems', () => {
  it('inserts the banner after the given number of full rows', () => {
    expect(summarize(build())).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 'banner-0', 9, 10]);
  });

  it.each([
    { columns: 1, expected: [1, 2, 'banner-0', 3, 4, 5, 6, 7, 8, 9, 10] },
    { columns: 2, expected: [1, 2, 3, 4, 'banner-0', 5, 6, 7, 8, 9, 10] },
    { columns: 4, expected: [1, 2, 3, 4, 5, 6, 7, 8, 'banner-0', 9, 10] },
  ])('counts rows using $columns column(s)', ({ columns, expected }) => {
    expect(summarize(build({ columns }))).toEqual(expected);
  });

  it('moves the banner when afterRow changes in config', () => {
    expect(summarize(build({ config: [promo(1)] }))).toEqual([1, 2, 3, 4, 'banner-0', 5, 6, 7, 8, 9, 10]);
  });

  it('places the banner at the end of the loaded products when exactly N rows are loaded', () => {
    expect(summarize(build({ products: makeProducts(8), listComplete: false }))).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 'banner-0',
    ]);
  });

  it('puts the banner at the end when the list is complete but shorter than N rows', () => {
    expect(summarize(build({ products: makeProducts(4) }))).toEqual([1, 2, 3, 4, 'banner-0']);
  });

  it('waits to show the banner while more pages remain and N rows are not loaded yet', () => {
    expect(summarize(build({ products: makeProducts(4), listComplete: false }))).toEqual([1, 2, 3, 4]);
  });

  it('inserts nothing when there are no products', () => {
    expect(build({ products: [] })).toEqual([]);
  });

  it('inserts several banners in order of position, keeping config order for ties', () => {
    const config = [promo(2), promo(1), promo(1)];
    expect(summarize(build({ config }))).toEqual([1, 2, 3, 4, 'banner-1', 'banner-2', 5, 6, 7, 8, 'banner-0', 9, 10]);
  });

  it('gives each banner a stable, unique key', () => {
    const keys = build({ config: [promo(1), promo(2)] }).flatMap((item) =>
      item.kind === GridItemKind.Banner ? [item.key] : [],
    );
    expect(keys).toEqual(['banner-0', 'banner-1']);
  });

  it('keeps the banner at the same position as more pages load, with no duplicates', () => {
    const config = [promo(2)];
    const page1 = summarize(build({ products: makeProducts(8), config, listComplete: false }));
    const page2 = summarize(build({ products: makeProducts(16), config, listComplete: false }));
    const page3 = summarize(build({ products: makeProducts(20), config, listComplete: true }));

    for (const items of [page1, page2, page3]) {
      expect(items.indexOf('banner-0')).toBe(8);
      expect(items.filter((item) => item === 'banner-0')).toHaveLength(1);
    }
  });

  describe('showIfRowMissing', () => {
    it('hides an opted-out banner when the list is complete but shorter than its row', () => {
      expect(summarize(build({ config: [sectionHeader(4, false)] }))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('shows an opted-out banner once its row exists', () => {
      const products = makeProducts(20);
      const items = summarize(build({ products, config: [sectionHeader(4, false)] }));
      expect(items.indexOf('banner-0')).toBe(16);
    });

    it('shows an opted-out banner when exactly the required rows are loaded', () => {
      expect(summarize(build({ products: makeProducts(16), config: [sectionHeader(4, false)] }))).toEqual([
        ...Array.from({ length: 16 }, (_, i) => i + 1),
        'banner-0',
      ]);
    });

    it('still shows banners that do not opt out at the end of a short list', () => {
      expect(summarize(build({ config: [sectionHeader(4, true)] })).at(-1)).toBe('banner-0');
      expect(summarize(build({ config: [sectionHeader(4)] })).at(-1)).toBe('banner-0');
    });

    it('applies the rule per banner', () => {
      const config = [promo(2), sectionHeader(4, false)];
      expect(summarize(build({ config }))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 'banner-0', 9, 10]);
    });
  });

  it('does not mutate its inputs', () => {
    const products = makeProducts(10);
    const config = [promo(2)];
    build({ products, config });
    expect(products).toEqual(makeProducts(10));
    expect(config).toEqual([promo(2)]);
  });
});
