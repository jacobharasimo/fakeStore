import { Box, Button, Card, CardActions, CardContent, Rating, Typography } from '@mui/material';
import Image from 'next/image';
import type { ProductTileProps } from './types';

const formatPrice = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format;

export const ProductTile = ({ product }: ProductTileProps) => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <Box sx={{ position: 'relative', aspectRatio: '1', bgcolor: 'common.white', m: 2 }}>
      <Image
        src={product.image}
        alt={product.title}
        fill
        sizes="(min-width: 900px) 25vw, (min-width: 600px) 50vw, 100vw"
        style={{ objectFit: 'contain' }}
      />
    </Box>
    <CardContent sx={{ flexGrow: 1, pt: 0 }}>
      <Typography
        variant="subtitle1"
        component="h2"
        sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
      >
        {product.title}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, my: 0.5 }}>
        <Rating value={product.rating.rate} precision={0.1} readOnly size="small" />
        <Typography variant="caption" color="text.secondary">
          ({product.rating.count})
        </Typography>
      </Box>
      <Typography variant="h6" component="p">
        {formatPrice(product.price)}
      </Typography>
    </CardContent>
    <CardActions sx={{ p: 2, pt: 0 }}>
      <Button variant="contained" fullWidth>
        Add to Cart
      </Button>
    </CardActions>
  </Card>
);
