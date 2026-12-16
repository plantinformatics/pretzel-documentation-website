import { HomeLayout } from 'fumadocs-ui/layouts/home';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageContent } from '@/components/page-content';
import { available } from '@/lib/products';
import { source } from '@/lib/source';

const findPage = () => source.getPage(['plantinformatics']) ?? notFound();

export function generateMetadata(): Metadata {
  const { title, description } = findPage().data;
  // the page stands on its own domain, so its title leaves off the docs site's name
  return { title: { absolute: title }, description, alternates: { canonical: '/plantinformatics/' } };
}

/** The home page for Plantinformatics, the organisation. Its contents are in `content/docs/plantinformatics.mdx`. */
export default function PlantinformaticsPage() {
  return (
    <HomeLayout
      // on plantinformatics.io, `/` is this page
      nav={{ title: 'Plantinformatics', url: '/' }}
      links={available.map(({ name, home }) => ({ text: name, url: home }))}
    >
      <div className="prose mx-auto w-full max-w-(--fd-layout-width) px-4 pt-14 pb-20 md:px-6 md:pt-20">
        <PageContent page={findPage()} />
      </div>
    </HomeLayout>
  );
}
