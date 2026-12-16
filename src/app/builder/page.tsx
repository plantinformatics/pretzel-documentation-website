import type { Metadata } from 'next';
import { PageBuilder } from '@/components/builder';
import { Door } from '@/components/builder/door';
import { canUseBuilder, isSetUp } from '@/lib/builder-access';
import { source } from '@/lib/source';

export const metadata: Metadata = {
  title: { absolute: 'Plantinformatics page builder' },
  description: 'Write and preview pages for this site',
  robots: { index: false },
};

export default async function BuilderPage() {
  const open = await canUseBuilder();
  const pages = source
    .getPages()
    .map(({ data, url, path }) => ({ title: data.title, url: url === '/' ? url : `${url}/`, path }))
    .sort((a, b) => a.path.localeCompare(b.path));

  // PROTOTYPE: compare the top bar's layouts, in development and Vercel previews
  const compare = process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview';

  // a preview of a pull request saves to that pull request
  return (
    <Door open={open} isSetUp={isSetUp}>
      {open && <PageBuilder pages={pages} branch={process.env.VERCEL_GIT_COMMIT_REF ?? 'main'} compare={compare} />}
    </Door>
  );
}
