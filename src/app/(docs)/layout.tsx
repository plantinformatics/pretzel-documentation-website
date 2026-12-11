import { ProductLayout } from '@/components/product-layout';
import { getProductTabs, groupByProduct } from '@/lib/products';
import { siteName } from '@/lib/site';
import { source } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/'>) {
  const tree = groupByProduct(source.getPageTree());

  return (
    <ProductLayout
      tree={tree}
      tabs={getProductTabs(tree)}
      nav={{ title: siteName }}
    >
      {children}
    </ProductLayout>
  );
}
