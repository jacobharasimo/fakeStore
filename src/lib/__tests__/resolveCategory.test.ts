import { resolveCategory } from '../resolveCategory';

const categories = ['electronics', 'jewelery'];

describe('resolveCategory', () => {
  it('returns a known category', () => {
    expect(resolveCategory(categories, 'jewelery')).toBe('jewelery');
  });

  it.each([undefined, '', 'nope'])('falls back to undefined (All) for %s', (value) => {
    expect(resolveCategory(categories, value)).toBeUndefined();
  });

  it('uses the first value when the param is repeated', () => {
    expect(resolveCategory(categories, ['electronics', 'jewelery'])).toBe('electronics');
  });
});
