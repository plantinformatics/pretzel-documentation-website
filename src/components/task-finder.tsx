'use client';

import Link from 'fumadocs-core/link';
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ArrowRight, Filter } from 'lucide-react';
import { useState } from 'react';
import { findProduct, findProductByName } from '@/lib/products';

type Task = [task: string, product: string, href: string];

/** What people come to do, and the page that explains how. Add a line here for each new guide. */
const groups: { title: string; tasks: Task[] }[] = [
  {
    title: 'Find accessions',
    tasks: [
      ['Search by crop, country, name or accession number', 'Genolink', '/Genolink/user-guide/search-accessions/'],
      ['Show only accessions with genotypes', 'Genolink', '/Genolink/user-guide/search-accessions/#filtering-for-genotyped-accessions'],
      ['Find accessions carrying a haplotype', 'Pretzel', '/Use-Cases/Finding-genotyped-accessions-carrying-a-specific-haplotype/'],
      ['Summarise accessions for a set of SNPs', 'Pretzel', '/Use-Cases/Creating-a-summary-of-accessions-for-a-known-set-of-SNPs/'],
    ],
  },
  {
    title: 'Explore diversity',
    tasks: [
      ['Understand a PCA plot', 'Fairybread', '/Fairybread/user-guide/read-the-plot/'],
      ['Colour a plot by country, or select part of it', 'Fairybread', '/Fairybread/user-guide/explore-the-plot/'],
      ['Find my own genotypes on a plot', 'Fairybread', '/Fairybread/user-guide/custom-list/'],
    ],
  },
  {
    title: 'Look at genomes',
    tasks: [
      ['Find a marker or gene by its ID', 'Pretzel', '/Use-Cases/Finding-the-genomic-location-of-markers-or-genes-by-id/'],
      ['Find a marker or gene by its DNA sequence', 'Pretzel', '/Use-Cases/Finding-a-marker-or-gene-on-a-genome-using-dna-sequence/'],
      ['Visualise QTLs', 'Pretzel', '/Use-Cases/Visualising-QTLs/'],
      ['Compare genome assemblies', 'Pretzel', '/Use-Cases/Comparative-mapping-to-compare-assemblies/'],
      ['View genotypes in a genomic region', 'Pretzel', '/Use-Cases/Visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/'],
    ],
  },
  {
    title: 'Get and share data',
    tasks: [
      ['Request genotypes by region or marker', 'Genolink', '/Genolink/user-guide/genotype-data/'],
      ['Export genotypes as VCF', 'Genolink', '/Genolink/user-guide/genotype-data/#exporting-to-vcf'],
      ['Export passport data', 'Genolink', '/Genolink/user-guide/passport-data/#exporting-passport-data'],
      ['Export a plot, or share a link to it', 'Fairybread', '/Fairybread/user-guide/export-and-share/'],
      ['Upload my own data', 'Pretzel', '/Basic-Functions/Upload-tab/'],
    ],
  },
  {
    title: 'Build and host',
    tasks: [
      ['Get data from a script with the API', 'Genolink', '/Genolink/api/'],
      ['Host Pretzel for private data', 'Pretzel', '/Self-Hosting/Quick-setup/'],
    ],
  },
];

const names = ['Genolink', 'Fairybread', 'Pretzel'];

function ProductName({ name }: { name: string }) {
  const { icon: Icon } = findProductByName(name) ?? findProduct();
  return (
    <span className="inline-flex items-center gap-2" style={{ color: `var(--${name.toLowerCase()}-color)` }}>
      <Icon className="size-4" aria-hidden /> {name}
    </span>
  );
}

/** The documentation's home page: a list of tasks, whichever product they need. */
export function TaskFinder() {
  const [query, setQuery] = useState('');
  const [product, setProduct] = useState('');

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = groups
    .map(({ title, tasks }) => ({
      title,
      tasks: tasks.filter(([task, name]) => {
        const text = `${title} ${task} ${name}`.toLowerCase();
        return (!product || name === product) && words.every((word) => text.includes(word));
      }),
    }))
    .filter(({ tasks }) => tasks.length > 0);

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[21rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-10 lg:self-start">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight md:text-5xl">What do you want to do?</h1>
        <p className="mt-4 text-fd-muted-foreground">
          Step-by-step guides for Genolink, Fairybread and Pretzel.
        </p>
        <label className="mt-7 flex items-center gap-3 rounded-lg border border-fd-foreground/40 bg-fd-card px-3 focus-within:outline-2 focus-within:outline-fd-ring">
          <Filter className="size-4 shrink-0 text-fd-muted-foreground" aria-hidden />
          <span className="sr-only">Filter tasks</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter tasks, such as QTL"
            className="h-12 w-full bg-transparent text-base outline-none placeholder:text-fd-muted-foreground"
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Product">
          {['', ...names].map((name) => (
            <button
              key={name}
              aria-pressed={product === name}
              onClick={() => setProduct(name)}
              className="min-h-10 rounded-full border px-3 text-sm font-medium hover:bg-fd-muted aria-pressed:border-fd-foreground aria-pressed:bg-fd-foreground aria-pressed:text-fd-background"
            >
              {name || 'All'}
            </button>
          ))}
        </div>
        <nav aria-label="Product documentation" className="mt-8 border-t max-lg:hidden">
          {names.map((name) => (
            <Link key={name} href={findProductByName(name)?.home} className="flex items-center justify-between border-b py-3 font-medium hover:bg-fd-muted">
              <ProductName name={name} />
              <span className="text-sm font-normal text-fd-muted-foreground">All {name} docs</span>
            </Link>
          ))}
        </nav>
      </div>

      <div aria-live="polite">
        {found.map(({ title, tasks }) => (
          <section key={title} className="mb-10">
            <h2 className="border-b-2 border-fd-foreground pb-2 text-lg font-semibold">{title}</h2>
            <ul>
              {tasks.map(([task, name, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group grid items-center gap-x-6 gap-y-1 border-b px-1 py-3.5 hover:bg-fd-muted sm:grid-cols-[minmax(0,1fr)_7.5rem_1rem]"
                  >
                    <span className="text-lg font-medium">{task}</span>
                    <span className="text-sm font-medium"><ProductName name={name} /></span>
                    <ArrowRight className="size-4 text-fd-muted-foreground transition-transform group-hover:translate-x-1 max-sm:hidden" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {found.length === 0 && (
          <div className="border-t-2 border-fd-foreground py-8">
            <p className="text-lg font-medium">No tasks match</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setQuery('');
                  setProduct('');
                }}
                className="rounded-lg border px-4 py-2 font-medium hover:bg-fd-muted"
              >
                Show all tasks
              </button>
              <FullSearchTrigger className="w-56" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
