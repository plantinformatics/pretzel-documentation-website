import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { getProductTabs, groupByProduct } from '@/lib/products';
import { pretzelUrl, repoUrl, siteName } from '@/lib/site';
import { source } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/'>) {
  const tree = groupByProduct(source.getPageTree());

  return (
    <DocsLayout
      tree={tree}
      tabs={getProductTabs(tree)}
      nav={{ title: siteName }}
      githubUrl={repoUrl}
      links={[{ text: 'Open Pretzel', url: pretzelUrl, external: true }]}
    >
      {children}
    </DocsLayout>
  );
}
