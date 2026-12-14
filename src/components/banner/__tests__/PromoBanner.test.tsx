import { render, screen } from '@testing-library/react';
import { PromoBanner } from '../PromoBanner';

describe('PromoBanner', () => {
  it('shows the title and description', () => {
    render(<PromoBanner title="Summer sale" description="Up to 50% off" />);
    expect(screen.getByRole('heading', { name: 'Summer sale' })).toBeInTheDocument();
    expect(screen.getByText('Up to 50% off')).toBeInTheDocument();
  });

  it('shows a call-to-action link when a label and href are provided', () => {
    render(<PromoBanner title="Sale" ctaLabel="Shop now" ctaHref="/sale" />);
    expect(screen.getByRole('link', { name: 'Shop now' })).toHaveAttribute('href', '/sale');
  });

  it('shows no call-to-action when no label is provided', () => {
    render(<PromoBanner title="Sale" ctaHref="/sale" />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('works with only a title', () => {
    render(<PromoBanner title="Just a title" />);
    expect(screen.getByRole('heading', { name: 'Just a title' })).toBeInTheDocument();
  });
});
