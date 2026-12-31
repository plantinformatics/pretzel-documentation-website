import { ProductLayout } from '@/components/product-layout';
import { DocsSearch } from '@/components/search-provider';
import { SiteTitle } from '@/components/site-header';
import { getProductTabs, groupByProduct } from '@/lib/products';
import { source } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/'>) {
  const tree = groupByProduct(source.getPageTree());

  return (
    <DocsSearch>
      <ProductLayout
        tree={tree}
        tabs={getProductTabs(tree)}
        nav={{ title: <SiteTitle /> }}
      >
        {children}
      </ProductLayout>
    </DocsSearch>
  );
}
