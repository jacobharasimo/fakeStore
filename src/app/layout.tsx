import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { Providers } from './providers';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Fake Store',
  description: 'Product listing page built on the Fake Store API',
};

const RootLayout = ({ children }: LayoutProps<'/'>) => (
  <html lang="en" className={geistSans.variable}>
    <body>
      <AppRouterCacheProvider>
        <Providers>{children}</Providers>
      </AppRouterCacheProvider>
    </body>
  </html>
);

export default RootLayout;
