/** Turns a raw `?category=` value into a known category, or undefined (All) for anything else. */
export const resolveCategory = (categories: string[], raw?: string | string[]): string | undefined => {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && categories.includes(value) ? value : undefined;
};
