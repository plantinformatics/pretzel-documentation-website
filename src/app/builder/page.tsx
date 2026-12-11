import type { Metadata } from 'next';
import { PageBuilder } from '@/components/builder';
import { source } from '@/lib/source';

export const metadata: Metadata = {
  title: 'Page builder',
  description: 'Write and preview pages for this site',
  robots: { index: false },
};

export default function BuilderPage() {
  const pages = source
    .getPages()
    .map(({ data, url, path }) => ({ title: data.title, url: url === '/' ? url : `${url}/`, path }))
    .sort((a, b) => a.path.localeCompare(b.path));

  // a preview of a pull request saves to that pull request
  return <PageBuilder pages={pages} branch={process.env.VERCEL_GIT_COMMIT_REF ?? 'main'} />;
}
