import { render, screen } from '@testing-library/react';
import { makeProduct } from '@/__tests__/fixtures';
import { ProductTile } from '../ProductTile';

describe('ProductTile', () => {
  const product = makeProduct(1, {
    title: 'Backpack',
    price: 109.95,
    image: 'https://fakestoreapi.com/img/1.png',
    rating: { rate: 3.9, count: 120 },
  });

  it('shows the product image, title, price and rating', () => {
    render(<ProductTile product={product} />);

    expect(screen.getByRole('img', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3.9 Stars' })).toBeInTheDocument();
    expect(screen.getByText('(120)')).toBeInTheDocument();
  });

  it('has an Add to Cart button', () => {
    render(<ProductTile product={product} />);
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeEnabled();
  });
});
