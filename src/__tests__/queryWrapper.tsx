import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { WrapperProps } from './types';

export const createQueryWrapper = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const QueryWrapper = ({ children }: WrapperProps) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return QueryWrapper;
};
