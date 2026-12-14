import type { ReactNode } from 'react';

export type ProvidersProps = { children: ReactNode };

export type ListingProps = Pick<PageProps<'/'>, 'searchParams'>;
