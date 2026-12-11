import Link from 'fumadocs-core/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { findProduct, findProductByName } from '@/lib/products';
import { AxesArt, LedgerArt, PlotArt } from './art';
import { Footer, gutter, Header } from './shared';

const panels = [
  { name: 'Genolink', question: 'Which accessions exist?', answer: 'Search the world’s genebanks by crop, country or name, then get the genotypes.', Art: LedgerArt },
  { name: 'Fairybread', question: 'How are they related?', answer: 'See a whole crop collection on one plot, beside where each genotype came from.', Art: PlotArt },
  { name: 'Pretzel', question: 'What’s in their genomes?', answer: 'Line up genomes, genetic maps, QTLs and genotypes to find the haplotype you need.', Art: AxesArt },
];

/** Three full-height fields of colour, one for each product. */
export function VariantA() {
  return (
    <>
      <div className="flex flex-col lg:min-h-svh">
        <Header />
        <div className={`${gutter} flex flex-wrap items-end justify-between gap-x-10 gap-y-2 py-7`}>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">What do you want to find out?</h1>
          <p className="text-fd-muted-foreground">Choose a tool to read its documentation.</p>
        </div>
        <main className="grid flex-1 lg:grid-cols-3">
          {panels.map(({ name, question, answer, Art }) => {
            const product = findProductByName(name) ?? findProduct();
            return (
              <section
                key={name}
                style={{ background: `var(--${name.toLowerCase()}-color)` }}
                className="group relative flex flex-col p-6 text-white md:p-8 lg:pb-24 dark:text-neutral-950"
              >
                <Art className="mx-auto h-44 w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none lg:h-auto lg:max-h-72 lg:min-h-0 lg:flex-1" />
                <h2 className="mt-7 max-w-[16ch] text-4xl leading-[1.05] font-bold tracking-tight lg:min-h-[2.1em] xl:text-5xl">
                  {question}
                </h2>
                <p className="mt-4 max-w-[38ch] text-lg leading-snug lg:min-h-[5.5rem]">{answer}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 font-semibold">
                  <Link
                    href={product.home}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 text-black outline-offset-4 outline-current after:absolute after:inset-0 dark:bg-neutral-950 dark:text-white"
                  >
                    {name} docs <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <a href={product.app} className="relative z-10 inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline">
                    Open {name} <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
              </section>
            );
          })}
        </main>
      </div>
      <Footer />
    </>
  );
}
