import { render, screen } from '@testing-library/react';
import { SectionHeader } from '../SectionHeader';

describe('SectionHeader', () => {
  it('shows the heading and subheading', () => {
    render(<SectionHeader heading="More to explore" subheading="Hand-picked for you" />);
    expect(screen.getByRole('heading', { name: 'More to explore' })).toBeInTheDocument();
    expect(screen.getByText('Hand-picked for you')).toBeInTheDocument();
  });

  it('works with only a heading', () => {
    render(<SectionHeader heading="More to explore" />);
    expect(screen.getByRole('heading', { name: 'More to explore' })).toBeInTheDocument();
  });
});
