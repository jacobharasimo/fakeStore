import { Box } from '@mui/material';
import { GRID_COLUMNS } from '@/lib/constants';
import type { ProductGridProps } from './types';

/** Responsive grid; column counts come from GRID_COLUMNS. */
export const ProductGrid = ({ children, ...props }: ProductGridProps) => (
  <Box
    {...props}
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: {
        xs: `repeat(${GRID_COLUMNS.xs}, 1fr)`,
        sm: `repeat(${GRID_COLUMNS.sm}, 1fr)`,
        md: `repeat(${GRID_COLUMNS.md}, 1fr)`,
      },
    }}
  >
    {children}
  </Box>
);
