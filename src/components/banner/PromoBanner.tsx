import { Button, Paper, Typography } from '@mui/material';
import type { PromoBannerProps } from './types';

export const PromoBanner = ({ title, description, ctaLabel, ctaHref }: PromoBannerProps) => (
  <Paper
    component="section"
    elevation={0}
    sx={{
      p: { xs: 3, md: 4 },
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: 1,
      bgcolor: 'primary.main',
      color: 'primary.contrastText',
    }}
  >
    <Typography variant="h5" component="h2">
      {title}
    </Typography>
    {description && <Typography>{description}</Typography>}
    {ctaLabel && (
      <Button variant="contained" color="secondary" href={ctaHref} sx={{ mt: 1 }}>
        {ctaLabel}
      </Button>
    )}
  </Paper>
);
