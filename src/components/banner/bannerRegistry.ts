import { PromoBanner } from './PromoBanner';
import { SectionHeader } from './SectionHeader';
import { type BannerRegistry, BannerType } from './types';

/** Dictionary of banner type to component. Add one entry per new BannerType (see README.md). */
export const bannerRegistry: BannerRegistry = {
  [BannerType.Promo]: PromoBanner,
  [BannerType.SectionHeader]: SectionHeader,
};
