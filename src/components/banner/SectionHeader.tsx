import { Box, Divider, Typography } from '@mui/material';
import type { SectionHeaderProps } from './types';

export const SectionHeader = ({ heading, subheading }: SectionHeaderProps) => (
  <Box component="section" sx={{ py: 2 }}>
    <Divider sx={{ mb: 2 }} />
    <Typography variant="h5" component="h2">
      {heading}
    </Typography>
    {subheading && <Typography color="text.secondary">{subheading}</Typography>}
  </Box>
);
