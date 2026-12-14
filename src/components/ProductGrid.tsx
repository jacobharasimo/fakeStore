import { Box } from '@mui/material';
import type { ProductGridProps } from './types';

/** Responsive grid: 1 column on mobile, 2 on tablet, 4 on desktop. */
export const ProductGrid = ({ children, ...props }: ProductGridProps) => (
  <Box
    {...props}
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
    }}
  >
    {children}
  </Box>
);
