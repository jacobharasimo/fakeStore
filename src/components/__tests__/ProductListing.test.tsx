import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';
import { mockViewport } from '@/__tests__/viewport';
import { paginateProducts } from '@/lib/paginateProducts';
import { makeProduct, makeProducts } from '@/__tests__/fixtures';
import { createQueryWrapper } from '@/__tests__/queryWrapper';
import { server } from '@/__tests__/server';
import { bannerConfig as defaultBannerConfig } from '@/config/banners';
import { type BannerConfig, BannerType } from '../banner/types';
import { ProductListing } from '../ProductListing';

const electronics = makeProducts(10);
const jewelery = [101, 102].map((id) => makeProduct(id, { category: 'jewelery', title: `Ring ${id}` }));
const catalog = [...electronics, ...jewelery];
const categories = ['electronics', 'jewelery'];

const serveCatalog = () =>
  server.use(
    http.get('*/api/products', ({ request }) => {
      const params = new URL(request.url).searchParams;
      return HttpResponse.json(
        paginateProducts(catalog, {
          category: params.get('category') ?? undefined,
          page: Number(params.get('page')),
          limit: Number(params.get('limit')),
        }),
      );
    }),
  );

const renderListing = (initialCategory?: string, bannerConfig?: BannerConfig[]) => {
  const initialPage = paginateProducts(catalog, { category: initialCategory, page: 1, limit: 8 });
  return render(
    <ProductListing
      initialCategory={initialCategory}
      initialPage={initialPage}
      categories={categories}
      bannerConfig={bannerConfig}
    />,
    { wrapper: createQueryWrapper() },
  );
};

const tileTitles = () => screen.queryAllByText(/^(Product|Ring) \d+$/).map((el) => el.textContent);

beforeEach(() => window.history.replaceState(null, '', '/'));

describe('ProductListing', () => {
  it('renders the server-provided products and an All filter that is selected', () => {
    renderListing();
    expect(tileTitles()).toHaveLength(8);
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('selects the filter matching the initial category', () => {
    renderListing('jewelery');
    expect(screen.getByRole('button', { name: 'jewelery' })).toHaveAttribute('aria-pressed', 'true');
    expect(tileTitles()).toEqual(['Ring 101', 'Ring 102']);
  });

  it('filters by category, updates the URL, and clears with All', async () => {
    serveCatalog();
    const user = userEvent.setup();
    renderListing();

    await user.click(screen.getByRole('button', { name: 'jewelery' }));
    await waitFor(() => expect(tileTitles()).toEqual(['Ring 101', 'Ring 102']));
    expect(window.location.search).toBe('?category=jewelery');

    await user.click(screen.getByRole('button', { name: 'All' }));
    await waitFor(() => expect(tileTitles()).toHaveLength(8));
    expect(window.location.search).toBe('');
  });

  it('restores the previous filter when navigating back', async () => {
    serveCatalog();
    const user = userEvent.setup();
    renderListing();

    await user.click(screen.getByRole('button', { name: 'jewelery' }));
    await waitFor(() => expect(tileTitles()).toEqual(['Ring 101', 'Ring 102']));
    window.history.back();

    await waitFor(() => expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true'));
    await waitFor(() => expect(tileTitles()).toHaveLength(8));
  });

  it('loads the next page when the end of the list scrolls into view and stops at the end', async () => {
    serveCatalog();
    renderListing();

    mockAllIsIntersecting(true);

    await waitFor(() => expect(tileTitles()).toHaveLength(12));
    expect(await screen.findByText(/reached the end/i)).toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', async () => {
    server.use(http.get('*/api/products', () => HttpResponse.json({ items: [], page: 1, hasMore: false, total: 0 })));
    const user = userEvent.setup();
    renderListing();

    await user.click(screen.getByRole('button', { name: 'jewelery' }));

    expect(await screen.findByText(/no products found/i)).toBeInTheDocument();
  });

  it('shows an error with a retry that recovers', async () => {
    server.use(http.get('*/api/products', () => new HttpResponse(null, { status: 502 })));
    const user = userEvent.setup();
    renderListing();

    await user.click(screen.getByRole('button', { name: 'jewelery' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/something went wrong/i);

    serveCatalog();
    await user.click(within(alert).getByRole('button', { name: /retry/i }));

    await waitFor(() => expect(tileTitles()).toEqual(['Ring 101', 'Ring 102']));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows skeleton placeholders while a category loads', async () => {
    server.use(http.get('*/api/products', async () => new Promise(() => {})));
    const user = userEvent.setup();
    renderListing();

    await user.click(screen.getByRole('button', { name: 'jewelery' }));

    expect(await screen.findByTestId('products-loading')).toBeInTheDocument();
    expect(tileTitles()).toHaveLength(0);
  });
});

describe('ProductListing banner', () => {
  const promoAfter = (afterRow: number): BannerConfig[] => [
    { type: BannerType.Promo, afterRow, props: { title: 'Big sale' } },
  ];
  /** Tile titles and the banner title, in page order (skips the page heading). */
  const gridOrder = () =>
    screen
      .getAllByRole('heading')
      .map((heading) => heading.textContent ?? '')
      .filter((text) => text !== 'Products');

  afterEach(() => vi.unstubAllGlobals());

  it('shows the banner after the configured number of rows on desktop (4 columns)', () => {
    mockViewport(1200);
    renderListing(undefined, promoAfter(1));
    expect(gridOrder().indexOf('Big sale')).toBe(4);
  });

  it('counts rows by the current column count (1 column on mobile)', () => {
    mockViewport(400);
    renderListing(undefined, promoAfter(2));
    expect(gridOrder().indexOf('Big sale')).toBe(2);
  });

  it('moves the banner when the configured row changes', () => {
    mockViewport(1200);
    renderListing(undefined, promoAfter(2));
    expect(gridOrder().indexOf('Big sale')).toBe(8);
  });

  it('shows the banner at the end when the filtered list is shorter than the configured row', () => {
    mockViewport(1200);
    renderListing('jewelery', promoAfter(2));
    expect(gridOrder()).toEqual(['Ring 101', 'Ring 102', 'Big sale']);
  });

  it('keeps a single banner in place while more products load', async () => {
    serveCatalog();
    mockViewport(1200);
    renderListing(undefined, promoAfter(2));

    mockAllIsIntersecting(true);

    await waitFor(() => expect(tileTitles()).toHaveLength(12));
    const order = gridOrder();
    expect(order.filter((text) => text === 'Big sale')).toHaveLength(1);
    expect(order.indexOf('Big sale')).toBe(8);
  });

  describe('with showIfRowMissing: false', () => {
    const header = (afterRow: number): BannerConfig[] => [
      { type: BannerType.SectionHeader, afterRow, showIfRowMissing: false, props: { heading: 'More to explore' } },
    ];

    it('hides the banner on a filtered list that is too short for its row', () => {
      mockViewport(1200);
      renderListing('jewelery', header(1));
      expect(gridOrder()).toEqual(['Ring 101', 'Ring 102']);
    });

    it('hides the banner when all products are loaded but its row never exists', async () => {
      serveCatalog();
      mockViewport(1200);
      renderListing(undefined, header(4));

      mockAllIsIntersecting(true);

      await waitFor(() => expect(tileTitles()).toHaveLength(12));
      expect(gridOrder()).not.toContain('More to explore');
    });

    it('shows the banner after its row when that row exists', async () => {
      serveCatalog();
      mockViewport(1200);
      renderListing(undefined, header(2));

      mockAllIsIntersecting(true);

      await waitFor(() => expect(tileTitles()).toHaveLength(12));
      expect(gridOrder().indexOf('More to explore')).toBe(8);
    });
  });

  it('shows the banner from the default config when none is passed', () => {
    mockViewport(1200);
    renderListing();
    const [first] = defaultBannerConfig;
    const title = first.type === BannerType.Promo ? first.props.title : '';
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  });
});
