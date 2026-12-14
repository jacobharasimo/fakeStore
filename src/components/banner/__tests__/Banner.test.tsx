import { render, screen } from '@testing-library/react';
import { Banner } from '../Banner';
import { bannerRegistry } from '../bannerRegistry';
import { type BannerConfig, BannerType } from '../types';

describe('bannerRegistry', () => {
  it.each(Object.values(BannerType))('has a component for the %s banner type', (type) => {
    expect(bannerRegistry[type]).toBeDefined();
  });
});

describe('Banner', () => {
  const config: BannerConfig = {
    type: BannerType.Promo,
    afterRow: 2,
    props: { title: 'Free shipping', description: 'On orders over $50', ctaLabel: 'Learn more', ctaHref: '/shipping' },
  };

  it('renders the component registered for the configured type, with the configured props', () => {
    render(<Banner config={config} />);
    expect(screen.getByRole('heading', { name: 'Free shipping' })).toBeInTheDocument();
    expect(screen.getByText('On orders over $50')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute('href', '/shipping');
  });

  it('renders a different component when the config names a different type', () => {
    render(
      <Banner
        config={{ type: BannerType.SectionHeader, afterRow: 4, props: { heading: 'More to explore' } }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'More to explore' })).toBeInTheDocument();
  });

  it('renders nothing for a type that has no registered component (e.g. bad data from a CMS)', () => {
    // Simulates data from outside the type system (JSON, a CMS).
    const unknown = { ...config, type: 'does-not-exist' } as unknown as BannerConfig;
    const { container } = render(<Banner config={unknown} />);
    expect(container).toBeEmptyDOMElement();
  });
});
