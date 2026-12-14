@AGENTS.md

# Fake Store PLP (interview take-home)

Global rules in `~/.claude/CLAUDE.md` apply (TDD, functional tests, API layering, git). This file adds project facts only.

## Project
- Mock e-commerce Product Listing Page on https://fakestoreapi.com. Next.js, React, TypeScript.
- Timebox: 45 min target, 60 max. The whole session is recorded; the last ~5 min is a demo. Do not keep implementing after the recording ends.
- Judged on: how requirements are broken down and AI is directed, architecture decisions, reviewing and fixing generated code, clean reusable components, sensible TypeScript.
- Visual polish and exhaustive tests are NOT required. Core logic still gets unit tests.

## Requirements (definition of done)
- **Grid and tiles:** responsive grid (desktop and mobile). Reusable tile with image, title, price, customer rating and an Add to Cart button. No cart logic.
- **Filter:** at least one (category). Apply and clear without a page refresh.
- **Infinite scroll:** load more as the user scrolls. No duplicate products. Stop when all matching products are shown.
- **Rich grid:** a full-width component (promo banner or section header) inserted in the grid.
  - Component type and insertion row come from a local config.
  - Changing the position, or adding a type, must not require changes to core grid rendering.
  - Must work with responsive columns, filtering and infinite scroll.
  - Only one type (banner) is required. Design for more.
- **Quality:** loading, empty and error states. Efficient fetching and rendering.

## Design (agreed)
- `GET /api/products?category=&page=&limit=` returns `{ items, hasMore, total }`. `GET /api/categories`.
- Plain server functions in `src/lib/` call Fake Store with `revalidate` caching, then filter and paginate. Upstream has no offset and only 20 products. Page size 8.
- Client: TanStack Query `useInfiniteQuery` and `react-intersection-observer`.
- Rich grid (built): banners live in `src/components/banner/` (see its `README.md`). Config in `src/config/banners.ts` is `{ type: BannerType, afterRow, props }[]`; `bannerRegistry` maps type to component and `Banner` renders it with `createElement`; pure `buildGridItems({ products, config, columns, listComplete })` merges banners into the product list. Columns come from `GRID_COLUMNS` / `useGridColumns`. Known limitation: the server render assumes desktop columns, so on mobile the banner can shift once at hydration. Two types exist (`Promo`, `SectionHeader`); each config entry can set `showIfRowMissing: false` to hide the banner when the list is too short for its row (default true: show at the end). Adding a banner type: see the README.

## UI conventions
- Build from `@mui/material` so components are rich and reusable. Use MUI primitives directly (`Card`, `Box`, `Rating`, `Button`, `ToggleButtonGroup`, `Skeleton`, `Alert`).
- Thin wrappers around MUI are fine where they help reuse (e.g. `ProductTile`). Keep it simple: no custom design system or extra styling layers.
- Theme and Emotion cache are wired once in `layout.tsx` via `@mui/material-nextjs`.

## Code style (user preferences)
- Arrow functions only (`const f = () => {}`), including components, hooks and route handlers. No `function` declarations.
- Types and interfaces go in a `types.ts` in the same folder as the code that needs them (`src/lib/types.ts`, `src/components/types.ts`, ...).
- Strong typing: no `any`. Use optional `category?: string` instead of `category: string | undefined` (optional params go last).
- Enums instead of string-literal unions.

## Commands and gotchas
- `npm run dev | build | lint | typecheck | test | test:coverage` (`test:watch` while doing TDD).
- `typescript` is aliased to `@typescript/typescript6` so ESLint works. `npx tsc` is TypeScript 7.0.2. Do not "fix" this.
- Next builds with Turbopack. Vite is used only through Vitest. The `@/*` alias maps to `src/`.
- Tests live in a `__tests__/` folder next to the code they test: `src/**/__tests__/*.test.{ts,tsx}`. Shared test helpers (MSW server, fixtures, query wrapper) are in `src/__tests__/`. Coverage threshold is 80%.

## Deliverables
- README with local setup, AI tools used and known limitations.
- Demo: show changing `afterRow` in config, explain how to add a second rich type, and discuss trade-offs and anything incomplete.
- No secrets (public API). Do not commit unless asked.
