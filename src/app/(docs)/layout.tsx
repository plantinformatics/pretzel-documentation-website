import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { getLayoutTabs } from 'fumadocs-ui/layouts/shared';
import { comingSoon, groupByProduct } from '@/lib/products';
import { pretzelUrl, repoUrl, siteName } from '@/lib/site';
import { source } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/'>) {
  const tree = groupByProduct(source.getPageTree());

  return (
    <DocsLayout
      tree={tree}
      tabs={[...getLayoutTabs(tree), ...comingSoon]}
      nav={{ title: siteName }}
      githubUrl={repoUrl}
      links={[{ text: 'Open Pretzel', url: pretzelUrl, external: true }]}
    >
      {children}
    </DocsLayout>
  );
}
