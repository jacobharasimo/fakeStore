import { useMediaQuery, useTheme } from '@mui/material';
import { GRID_COLUMNS } from '@/lib/constants';

/**
 * Number of grid columns for the current viewport, matching the CSS grid in ProductGrid.
 * Before the viewport is known (server render) it assumes desktop; it corrects itself after hydration.
 */
export const useGridColumns = () => {
  const { breakpoints } = useTheme();
  const isDesktop = useMediaQuery(breakpoints.up('md'), { defaultMatches: true });
  const isTablet = useMediaQuery(breakpoints.up('sm'), { defaultMatches: true });

  if (isDesktop) return GRID_COLUMNS.md;
  return isTablet ? GRID_COLUMNS.sm : GRID_COLUMNS.xs;
};
