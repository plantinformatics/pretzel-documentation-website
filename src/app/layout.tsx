import { Analytics } from '@vercel/analytics/next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { DocsSearchDialog } from '@/components/search-dialog';
import { TrackDownloads } from '@/components/track-downloads';
import { ProductColors } from '@/lib/products';
import { siteDescription, siteName, siteUrl } from '@/lib/site';
import './global.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s - ${siteName}` },
  description: siteDescription,
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <ProductColors />
        <RootProvider search={{ SearchDialog: DocsSearchDialog }}>{children}</RootProvider>
        <TrackDownloads />
        <Analytics />
      </body>
    </html>
  );
}
