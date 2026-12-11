import Link from 'fumadocs-core/link';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Funding } from '@/components/home';
import { available, colorVariable } from '@/lib/products';
import type { Product } from '@/products.config';

export const metadata: Metadata = {
  title: { absolute: 'Plantinformatics' },
  description: 'Tools for exploring genebank diversity',
  alternates: { canonical: '/plantinformatics/' },
};

// the main product, which has no folder, goes first
const products = available.toSorted((a, b) => Number(!!a.folder) - Number(!!b.folder));

/** The landing page for Plantinformatics, the organisation. */
export default function PlantinformaticsPage() {
  return (
    <HomeLayout
      nav={{ title: 'Plantinformatics', url: '/plantinformatics/' }}
      links={products.map(({ name, home }) => ({ text: name, url: home }))}
    >
      <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 pt-14 pb-20 md:px-6 md:pt-20">
        <h1 className="max-w-[20ch] text-4xl leading-[1.1] font-bold tracking-tight text-balance md:text-5xl">
          Tools for exploring genebank diversity
        </h1>
        <p className="mt-5 max-w-[56ch] text-lg text-fd-muted-foreground">
          Find the right application for your question, and learn how to use it.
        </p>

        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.name} product={product} />
          ))}
        </ul>

        <Funding>
          <p>
            Funded by the{' '}
            <a href="https://agriculture.vic.gov.au/crops-and-horticulture/the-australian-grains-genebank">
              Australian Grains Genebank
            </a>{' '}
            Strategic Partnership, a joint investment by the Victorian State Government and the
            Grains Research and Development Corporation (GRDC).
          </p>
          <Image
            src="https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/home/agriculture-victoria-and-grdc-logos.svg"
            alt="Logos of Agriculture Victoria and the Grains Research and Development Corporation"
            width={638}
            height={93}
            unoptimized
          />
        </Funding>
      </div>
    </HomeLayout>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { name, question, screenshot, home, app } = product;

  return (
    <li
      style={{ '--product': `var(${colorVariable(product)})` } as React.CSSProperties}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-fd-card transition-colors hover:border-(--product)"
    >
      <div className="bg-(--product)/10 px-5 pt-5">
        <Image
          {...screenshot}
          alt={screenshot.alt}
          sizes="(min-width: 1024px) 420px, 100vw"
          preload
          className="aspect-[16/9] w-full rounded-t-lg border border-b-0 object-cover object-top"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="flex items-center gap-2.5 text-xl font-semibold">
          <product.icon className="size-6 text-(--product)" aria-hidden />
          {/* the whole card leads to the docs */}
          <Link href={home} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h2>
        <p className="mt-2 mb-5 text-fd-muted-foreground">{question}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          {app && (
            <a
              href={app}
              target="_blank"
              rel="noreferrer"
              className="relative z-1 inline-flex items-center gap-2 rounded-lg bg-(--product) px-4 py-2.5 font-medium text-fd-background transition-opacity hover:opacity-90"
            >
              Open {name}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
          <span
            className="inline-flex items-center gap-1.5 font-medium text-(--product) group-hover:underline"
            aria-hidden
          >
            Read the docs <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </li>
  );
}
