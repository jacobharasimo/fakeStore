import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockViewport } from '@/__tests__/viewport';
import { GRID_COLUMNS } from '@/lib/constants';
import { useGridColumns } from '../useGridColumns';

afterEach(() => vi.unstubAllGlobals());

describe('useGridColumns', () => {
  it.each([
    { width: 1200, columns: GRID_COLUMNS.md },
    { width: 700, columns: GRID_COLUMNS.sm },
    { width: 400, columns: GRID_COLUMNS.xs },
  ])('returns $columns column(s) at $width px', ({ width, columns }) => {
    mockViewport(width);
    const { result } = renderHook(() => useGridColumns());
    expect(result.current).toBe(columns);
  });

  it('assumes the desktop column count when the viewport cannot be measured (server render)', () => {
    const { result } = renderHook(() => useGridColumns());
    expect(result.current).toBe(GRID_COLUMNS.md);
  });
});
