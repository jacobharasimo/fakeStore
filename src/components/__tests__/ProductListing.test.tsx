import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';
import { paginateProducts } from '@/lib/paginateProducts';
import { makeProduct, makeProducts } from '@/test/fixtures';
import { createQueryWrapper } from '@/test/queryWrapper';
import { server } from '@/test/server';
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

const renderListing = (initialCategory?: string) => {
  const initialPage = paginateProducts(catalog, { category: initialCategory, page: 1, limit: 8 });
  return render(
    <ProductListing initialCategory={initialCategory} initialPage={initialPage} categories={categories} />,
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
