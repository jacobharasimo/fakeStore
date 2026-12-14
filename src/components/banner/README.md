# Banners in the product grid

A banner is a full-width component placed between rows of products. Which banner, and where, is decided by
config (`src/config/banners.ts`). The product grid itself knows nothing about banners.

## How it works

```
src/config/banners.ts        which banners, after which row        (the only file you edit to move one)
        │
        ▼
buildGridItems()             merges products + banners into one ordered list (pure function)
        │
        ▼
GridItems → Banner           Banner looks the config's `type` up in bannerRegistry
        │                    and renders it with React.createElement(Component, props)
        ▼
bannerRegistry               dictionary: BannerType → component
```

| File | Role |
| --- | --- |
| `types.ts` | `BannerType` enum, props per type (`BannerPropsMap`), `BannerConfig`, `GridItem` |
| `buildGridItems.ts` | Decides where banners go in the product list |
| `bannerRegistry.ts` | The dictionary of type to component |
| `Banner.tsx` | Renders one config entry through the dictionary, spanning every grid column |
| `GridItems.tsx` | Renders the merged list (product tiles and banners) |
| `PromoBanner.tsx`, `SectionHeader.tsx` | The banner types that exist today |

## Move or add a banner (no code changes)

Edit `src/config/banners.ts`:

```ts
export const bannerConfig: BannerConfig[] = [
  { type: BannerType.Promo, afterRow: 2, props: { title: 'Free shipping', ctaLabel: 'Shop', ctaHref: '/deals' } },
  { type: BannerType.SectionHeader, afterRow: 4, showIfRowMissing: false, props: { heading: 'More to explore' } },
];
```

- `afterRow: 2` means after two full rows of products. Change the number and the banner moves.
- `showIfRowMissing` (optional, default `true`) decides what happens when the list is complete but has fewer than
  `afterRow` rows: `true` shows the banner at the end of the list, `false` leaves it out. The section header above
  only appears when at least 4 full rows exist.
- Several entries are fine; they are ordered by position (ties keep config order).

### Placement rules

- **Rows depend on the screen.** The row is converted to a product count using the current column count
  (`GRID_COLUMNS` in `src/lib/constants.ts`: 1 on mobile, 2 on tablet, 4 on desktop). `afterRow: 2` is after the
  8th product on desktop and after the 2nd on mobile.
- **Infinite scroll:** the banner stays at the same product index as more pages load. If fewer than `afterRow` rows
  are loaded and more pages remain, it waits; once the list is complete it goes at the end.
- **Short lists** (for example a small category) show the banner at the end of the list, unless it sets
  `showIfRowMissing: false`, in which case it is left out. Banners are judged separately, so one can show while another hides.
- **No products** means no banner.
- **Server render:** the server doesn't know the screen width, so it assumes desktop columns and the client corrects
  it after hydration. On mobile the banner can move once, right after the page loads.

## Add a new banner type

Say you want an `ImageBanner`. The compiler tells you what is missing at each step.

1. **Enum** (`types.ts`): `ImageBanner = 'image-banner'` in `BannerType`.
2. **Props** (`types.ts`): add `[BannerType.ImageBanner]: { src: string; alt: string }` to `BannerPropsMap`.
   `BannerConfig` picks it up automatically. Typecheck now fails on `bannerRegistry.ts` (missing entry).
3. **Component:** create `ImageBanner.tsx` that takes those props.
4. **Dictionary** (`bannerRegistry.ts`): add `[BannerType.ImageBanner]: ImageBanner`.
5. **Use it** (`src/config/banners.ts`):
   `{ type: BannerType.ImageBanner, afterRow: 6, props: { src: '/sale.png', alt: 'Sale' } }`.
6. **Test it:** add a test for the component, like `__tests__/SectionHeader.test.tsx`. The registry test
   (`__tests__/Banner.test.tsx`) already checks that every `BannerType` has a component.

`buildGridItems`, `Banner`, `GridItems` and the grid are not touched.

## Unknown types

If config is ever loaded from JSON or a CMS and names a type that isn't in the dictionary, `Banner` renders nothing
instead of crashing.

## Limitations

- Banners are not filtered by category; they appear in every view.
- Config is a local TypeScript file. Loading it from an API would only change where `bannerConfig` comes from
  (and would need runtime validation of `type` and `props`).
