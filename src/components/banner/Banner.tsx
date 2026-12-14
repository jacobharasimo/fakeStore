import { Box } from '@mui/material';
import { createElement } from 'react';
import { bannerRegistry } from './bannerRegistry';
import type { BannerPropsMap, BannerProps, BannerType } from './types';

const createBanner = <K extends BannerType>(type: K, props: BannerPropsMap[K]) =>
  createElement(bannerRegistry[type], props);

/** Renders the banner named by `config.type`, spanning every column of the product grid. */
export const Banner = ({ config }: BannerProps) => {
  // Config may come from outside the type system (JSON, a CMS), so an unknown type renders nothing.
  if (!(config.type in bannerRegistry)) return null;

  return <Box sx={{ gridColumn: '1 / -1' }}>{createBanner(config.type, config.props)}</Box>;
};
