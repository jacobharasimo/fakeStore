import { useCallback, useEffect, useState } from 'react';

/**
 * Selected category, mirrored to `?category=` so it can be bookmarked and resumed.
 * Changes use history.pushState (no navigation or server round trip); back/forward restore the previous filter.
 */
export const useCategoryParam = (categories: string[], initialCategory?: string) => {
  const [category, setCategoryState] = useState(initialCategory);

  useEffect(() => {
    const onPopState = () => {
      const value = new URLSearchParams(window.location.search).get('category');
      setCategoryState(value && categories.includes(value) ? value : undefined);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [categories]);

  const setCategory = useCallback((next?: string) => {
    setCategoryState(next);
    window.history.pushState(null, '', next ? `?category=${encodeURIComponent(next)}` : window.location.pathname);
  }, []);

  return [category, setCategory] as const;
};
