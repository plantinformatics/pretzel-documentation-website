import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { pretzelUrl, repoUrl, siteName } from '@/lib/shared';
import { source } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      nav={{ title: siteName }}
      githubUrl={repoUrl}
      links={[{ text: 'Open Pretzel', url: pretzelUrl, external: true }]}
    >
      {children}
    </DocsLayout>
  );
}
