'use client';

import { DocsLayout, type DocsLayoutProps } from 'fumadocs-ui/layouts/docs';
import { FullSearchTrigger, SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { findProduct } from '@/lib/products';
import { saveSelectedProduct } from '@/lib/selected-product';

/** The site's layout, with links to the selected product's app and code. */
export function ProductLayout(props: DocsLayoutProps) {
  const product = findProduct(usePathname().split('/')[1]);

  useEffect(() => saveSelectedProduct(product.name), [product.name]);

  return (
    <DocsLayout
      {...props}
      nav={{ ...props.nav, url: product.home }}
      githubUrl={product.repo}
      links={
        product.app ? [{ text: `Open ${product.name}`, url: product.app, external: true }] : []
      }
      // search goes below the product dropdown. On phones it's in the header instead.
      slots={{ searchTrigger: { sm: SearchTrigger, full: () => null } }}
      sidebar={{ banner: <FullSearchTrigger hideIfDisabled className="max-md:hidden" /> }}
    />
  );
}
