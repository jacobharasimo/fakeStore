import { vi } from 'vitest';

/** jsdom has no layout, so answer `min-width` media queries for a pretend viewport of the given width. */
export const mockViewport = (width: number) => {
  vi.stubGlobal('matchMedia', (query: string) => {
    const minWidth = /min-width:\s*([\d.]+)px/.exec(query);
    return {
      matches: minWidth ? width >= Number(minWidth[1]) : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });
};
