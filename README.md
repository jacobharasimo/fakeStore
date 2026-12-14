# Fake Store: Product Listing Page

A mock e-commerce product listing page (PLP) built on the [Fake Store API](https://fakestoreapi.com/) with Next.js,
React and TypeScript. It was built for a timed interview assignment, with an AI coding agent doing most of the typing
and me directing it.

## Features

- **Responsive product grid** with reusable product tiles (image, title, price, rating, Add to Cart button).
  1 column on mobile, 2 on tablet, 4 on desktop. There is no cart; the button does nothing.
- **Category filter** with an "All" option. Applying and clearing it needs no page refresh, and the selection is kept
  in the URL (`/?category=jewelery`) so it can be bookmarked, shared and used with the back button.
- **Infinite scroll.** The first page is rendered on the server; the next pages load as you scroll. No duplicate
  products, and loading stops when everything that matches is on screen.
- **Rich product grid.** Full-width banners are inserted between rows of products, driven entirely by config.
  Two banner types exist (a promo and a section header); changing where a banner appears is a one-number edit.
- **Loading, empty and error states**, with a Retry button on errors.

## Run it locally

Requirements: Node.js 20.9 or newer (developed on Node 24) and npm. No API keys or environment variables are needed,
because the Fake Store API is public.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (includes React Query Devtools, bottom corner of the page) |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Run the unit tests once (Vitest) |
| `npm run test:watch` | Tests in watch mode |
| `npm run test:coverage` | Tests plus a coverage report (80% threshold enforced) |
| `npm run typecheck` | Type-check with TypeScript 7 (`tsc --noEmit`) |
| `npm run lint` | ESLint |

## Show the banner config in action

Open `src/config/banners.ts`:

```ts
export const bannerConfig: BannerConfig[] = [
  { type: BannerType.Promo, afterRow: 2, props: { title: 'Free shipping on orders over $50', /* ... */ } },
  { type: BannerType.SectionHeader, afterRow: 4, showIfRowMissing: false, props: { heading: 'More to explore', /* ... */ } },
];
```

- Change `afterRow` and the banner moves. The grid code does not change.
- `showIfRowMissing: false` hides a banner when the list is too short to reach its row (the section header only
  appears when there are at least 4 full rows). The default, `true`, shows the banner at the end of a short list.
- "Row" means a full row at the current screen size, so `afterRow: 2` is after 8 products on desktop and after 2 on
  mobile.

Adding a third banner type takes five small steps (enum member, props type, component, dictionary entry, config
entry), and TypeScript tells you which one you missed. The steps are in
[`src/components/banner/README.md`](src/components/banner/README.md).

## Architecture

```
Browser ──► /api/products?category=&page=&limit=   ──► Route Handler (thin)
            /api/categories                              │
                                                         ▼
Server page (page.tsx) ───────────────────────────► lib/catalog.ts   ('use cache', 1 hour)
  renders first page + categories                        │
                                                         ▼
                                              Fake Store API (fetch whole list once)
```

- **Fake Store has no paging.** The API returns all 20 products, so the server fetches the list once, caches it with
  Next's `'use cache'`, and does the category filtering and pagination itself (`lib/paginateProducts.ts`).
  List responses are `{ items, page, hasMore, total }`.
- **Server first, React Query after.** `page.tsx` is a server component: it reads `?category=`, loads the first page
  and the categories, and hands them to the client. `useInfiniteProducts` (TanStack Query `useInfiniteQuery`) is
  seeded with that first page, so it isn't fetched twice, and loads later pages from `/api/products`.
- **Logic is in plain functions.** Route Handlers only parse the query and call `lib/catalog.ts`; the logic is in
  `paginateProducts`, `parseProductsQuery` and `buildGridItems`, which are pure and easy to test.
- **Banners are data-driven.** A config entry names a `type`; a dictionary (`bannerRegistry`) maps the type to a
  component, and `Banner` renders it with `React.createElement`. `buildGridItems` merges banners into the product
  list, so the grid itself knows nothing about them. A banner stays put as more pages load, and an unknown type renders
  nothing instead of crashing.
- **UI** is [MUI](https://mui.com/) (Material UI) components used directly, with thin wrappers where reuse helps.

```
src/
  app/            page, layout, providers, API route handlers
  components/     ProductListing, ProductTile, ProductGrid, CategoryFilter
    banner/       banner types, dictionary, buildGridItems, README
  config/         banners.ts (the banner config)
  hooks/          useInfiniteProducts, useCategoryParam, useGridColumns
  lib/            Fake Store client, pagination, catalog (cached), shared types and constants
  __tests__/      shared test helpers (MSW server, fixtures, viewport mock)
```

Each folder keeps its types in a `types.ts` and its tests in a `__tests__/` folder.

## Testing

Vitest, Testing Library and MSW (network mocking). Tests drive the public interface (components, hooks, route
handlers, pure functions) and assert on what a user or caller sees, not on internals. 86 tests; coverage at the last
run was 90% statements, 96.8% branches, 89.8% functions and 89.5% lines.

Features were built test-first: each test was run and seen to fail before the code that makes it pass.

## AI tools used

- **Claude Code** (Anthropic's CLI agent, running Claude Sonnet 5.5) was the main tool: planning, writing tests and
  code, running the checks, and verifying the app in a browser.
- **Skills / plugins inside Claude Code:** `superpowers` (brainstorming, planning and test-driven-development
  workflows), plus the Playwright browser tool for checking the running app (scrolling, filtering, screen widths).
- **MCP connectors:** Google Drive to read the assignment document. GitHub work used the `gh` CLI.
- **How I used it:** I set the direction and made the architecture calls (server-rendered first page then React
  Query, filter in the URL, the banner folder with a dictionary and `createElement`, the `showIfRowMissing` rule,
  code style rules). The agent planned, wrote tests then code, and I reviewed and redirected it along the way. It
  caught real bugs through the tests (for example a crash when the hook had no initial data) and a settings mistake
  in the test setup (an option that was silently ignored by the mocking library).
- Project rules the agent follows live in [`CLAUDE.md`](CLAUDE.md).

## Known limitations and trade-offs

- **Banner position can shift once on mobile.** The server doesn't know the screen width, so it assumes desktop
  columns; after hydration the client corrects it. On mobile the banner can move once right after load.
- **Fake Store limits.** Only 20 products, and no server-side paging, filtering or sorting; we do those ourselves on
  a cached copy (refreshed hourly). A real catalog would need paging in the data layer.
- **No runtime validation of API data.** Responses from Fake Store and from our own API are typed with a cast and not
  checked, which is fine for a known mock API but not for production.
- **Banners are not filtered by category** and config is a local TypeScript file. Loading it from a CMS would need
  validation of each entry's `type` and `props`.
- **Add to Cart does nothing**, by design (the brief excludes a cart).
- **Image loading.** The first row of images loads lazily, and the browser warns that the largest above-the-fold image
  should load eagerly (`priority`). I also saw one image-optimizer 500 once that I could not reproduce.
- **Only the category filter** exists; no search or sorting.
- **No end-to-end tests.** Unit and integration tests cover the logic and components; scrolling, responsive layout and
  full flows were checked by hand in a browser, not automated. `page.tsx` and `providers.tsx` have no unit tests.
- **TypeScript 7 setup.** `tsc` runs TypeScript 7, but ESLint and `next build` use the TypeScript 6 API through a
  package alias (`typescript` is `@typescript/typescript6`, and `@typescript/native` is TypeScript 7), because tools
  like typescript-eslint don't support the TypeScript 7 API yet. Don't "fix" the alias.

## With more time

- Sort and more filters (price, rating), and a search box.
- Load the banner config from a CMS or API, with schema validation.
- Pass the screen size from the server (for example a client hint) or use CSS-only placement to remove the mobile
  shift.
- Set `priority` on the first row of images; add retry and caching rules for images.
- Playwright tests for scrolling, filtering and the responsive layouts.
- Real paging in the data layer instead of caching the whole list.
