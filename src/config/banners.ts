import { type BannerConfig, BannerType } from '@/components/banner/types';

/**
 * Banners shown in the product grid. `afterRow` is the number of full rows of products before the banner;
 * `type` picks the component from the banner registry. Change `afterRow` to move a banner.
 * `showIfRowMissing: false` hides a banner when the list is too short to reach its row.
 */
export const bannerConfig: BannerConfig[] = [
  {
    type: BannerType.Promo,
    afterRow: 2,
    props: {
      title: 'Free shipping on orders over $50',
      description: 'Limited time offer on everything in the store.',
      ctaLabel: 'Shop deals',
      ctaHref: '#',
    },
  },
  {
    // Only shown when the list has at least 4 full rows; short lists skip it.
    type: BannerType.SectionHeader,
    afterRow: 4,
    showIfRowMissing: false,
    props: {
      heading: 'More to explore',
      subheading: 'Keep scrolling for more from the store.',
    },
  },
];
