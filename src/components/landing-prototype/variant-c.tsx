import Link from 'fumadocs-core/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { findProduct, findProductByName } from '@/lib/products';
import { JourneyArt } from './art';
import { Footer, gutter, Header, media } from './shared';

export const steps = [
  {
    name: 'Genolink',
    title: 'Search the genebank',
    example: 'The Australian Grains Genebank has 50,733 wheat accessions.',
    text: 'Filter accessions by crop, country or name. Then get genotypes for the ones you choose.',
    image: { src: 'images/genolink/user-guide/passport-filters-wheat-crop.png', width: 1912, height: 943, alt: 'Genolink’s filters and a table of wheat accessions' },
    links: [['Search accessions', '/Genolink/user-guide/search-accessions/'], ['Get genotype data', '/Genolink/user-guide/genotype-data/'], ['Use the API', '/Genolink/api/']],
  },
  {
    name: 'Fairybread',
    title: 'See the diversity',
    example: 'A wheat plot shows 33,818 genotypes, coloured by region.',
    text: 'Genotypes that are close together are alike. Select part of the plot to see where they came from.',
    image: { src: 'images/fairybread/user-guide/wheat-plot-and-table.png', width: 2880, height: 1800, alt: 'Fairybread’s plot of wheat, above a table of passport data' },
    links: [['Read the plot', '/Fairybread/user-guide/read-the-plot/'], ['Find your own genotypes', '/Fairybread/user-guide/custom-list/'], ['Export and share', '/Fairybread/user-guide/export-and-share/']],
  },
  {
    name: 'Pretzel',
    title: 'Find the haplotype',
    example: 'A worked example finds accessions with the Yr34/Yr48 stripe rust resistance haplotype.',
    text: 'Compare genomes, maps and QTLs to choose a region. Then find the accessions that match there.',
    image: { src: 'images/shared/yr34-yr48-haplotype-matches-chr5a.png', width: 1437, height: 923, alt: 'Pretzel’s chromosome 5A maps beside a table of genotypes' },
    links: [['Find a haplotype', '/Pretzel/Use-Cases/Finding-genotyped-accessions-carrying-a-specific-haplotype/'], ['Visualise QTLs', '/Pretzel/Use-Cases/Visualising-QTLs/'], ['Learn the basics', '/Pretzel/Basic-Functions/']],
  },
];

/** Links to each product's section, below a hero's graphic. */
export function ProductNav({ onPoint }: { onPoint?: (name: string | null) => void }) {
  return (
    <nav aria-label="Products" className={`${gutter} grid pt-6 pb-10 md:grid-cols-3 md:gap-8`}>
      {steps.map(({ name, title }) => (
        <a
          key={name}
          href={`#${name.toLowerCase()}`}
          onPointerEnter={onPoint && (() => onPoint(name))}
          onPointerLeave={onPoint && (() => onPoint(null))}
          onFocus={onPoint && (() => onPoint(name))}
          onBlur={onPoint && (() => onPoint(null))}
          className="group flex items-baseline justify-between gap-3 border-t-4 py-3"
          style={{ borderColor: `var(--${name.toLowerCase()}-color)` }}
        >
          <span className="text-xl font-semibold group-hover:underline">{title}</span>
          <span style={{ color: `var(--${name.toLowerCase()}-color)` }}>{name}</span>
        </a>
      ))}
    </nav>
  );
}

/** A section for each product, with its screenshot and links. */
export function ProductSections() {
  return (
    <>
        {steps.map(({ name, title, example, text, image, links }, i) => {
          const product = findProductByName(name) ?? findProduct();
          const color = `var(--${name.toLowerCase()}-color)`;
          return (
            <section key={name} id={name.toLowerCase()} className="scroll-mt-4 border-b">
              <div className={`${gutter} grid items-center gap-x-14 gap-y-8 py-14 lg:py-20 ${i === 1 ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"}`}>
                <div>
                  <p className="flex items-center gap-2 font-semibold" style={{ color }}>
                    <product.icon className="size-5" aria-hidden /> {name}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
                  <p className="mt-4 max-w-[44ch] text-lg text-fd-muted-foreground">{text}</p>
                  <p className="mt-4 max-w-[44ch] text-lg font-medium">{example}</p>
                  <ul className="mt-6 border-t">
                    {links.map(([label, href]) => (
                      <li key={href}>
                        <Link href={href} className="flex items-center justify-between border-b py-3 hover:bg-fd-muted">
                          {label} <ArrowRight className="size-4 text-fd-muted-foreground" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-3 font-medium">
                    <Link href={product.home} className="rounded-lg px-4 py-2.5 text-white dark:text-neutral-950" style={{ background: color }}>
                      {name} docs
                    </Link>
                    <a href={product.app} className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 hover:bg-fd-muted">
                      Open {name} <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  </div>
                </div>
                <div className={`rounded-xl p-3 md:p-5 ${i === 1 ? 'lg:order-first' : ''}`} style={{ background: color }}>
                  <Image src={media + image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 1024px) 720px, 100vw" className="rounded-md" />
                </div>
              </div>
            </section>
          );
        })}

        <section className={`${gutter} flex flex-wrap items-center justify-between gap-6 py-14`}>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Work through it yourself</h2>
            <p className="mt-2 max-w-[58ch] text-fd-muted-foreground">
              The manual from our August 2026 barley workshop covers all three tools.
            </p>
          </div>
          <Link href="/Workshops/workshops/" className="rounded-lg bg-fd-foreground px-4 py-2.5 font-medium text-fd-background">
            See the workshop
          </Link>
        </section>
    </>
  );
}

/** The three products as one workflow, following wheat through each. */
export function VariantC() {
  return (
    <>
      <Header />
      <main>
        <section className="dark bg-neutral-950 text-white">
          <div className={`${gutter} flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pt-12 pb-8`}>
            <h1 className="max-w-[19ch] text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-5xl lg:text-6xl">
              From a whole genebank to the plants you need
            </h1>
            <p className="max-w-[36ch] text-lg text-neutral-300">
              Three tools for finding useful diversity in crops. Use one, or follow them in order.
            </p>
          </div>
          <div className="mx-auto max-w-7xl md:px-8">
            <JourneyArt className="block h-72 w-full md:h-auto md:max-h-[400px]" />
          </div>
          <ProductNav />
        </section>

        <ProductSections />
      </main>
      <Footer />
    </>
  );
}
