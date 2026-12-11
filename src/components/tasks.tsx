'use client';

import Link from 'fumadocs-core/link';
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ArrowRight, Filter } from 'lucide-react';
import { createContext, type ReactNode, use, useState } from 'react';
import { available, colorVariable, findProductByName } from '@/lib/products';

const FilterContext = createContext({ query: '', product: '' });
const GroupContext = createContext('');

function ProductName({ name }: { name: string }) {
  const product = findProductByName(name);
  if (!product) return name;
  return (
    <span className="inline-flex items-center gap-2" style={{ color: `var(${colorVariable(product)})` }}>
      <product.icon className="size-4" aria-hidden /> {name}
    </span>
  );
}

/** A list of things people come to do, which they can filter. It holds groups of tasks. */
export function Tasks({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  const [query, setQuery] = useState('');
  const [product, setProduct] = useState('');

  return (
    <section className="not-prose @container mt-16 border-t pt-12 md:mt-20 md:pt-16">
      <div className="grid gap-x-16 gap-y-10 @4xl:grid-cols-[21rem_minmax(0,1fr)]">
        <div className="@4xl:sticky @4xl:top-10 @4xl:self-start">
          <h2 className="text-3xl leading-tight font-bold tracking-tight">{title}</h2>
          {text && <p className="mt-4 text-fd-muted-foreground">{text}</p>}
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
            {['', ...available.map(({ name }) => name)].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={product === name}
                onClick={() => setProduct(name)}
                className="min-h-10 rounded-full border px-3 text-sm font-medium hover:bg-fd-muted aria-pressed:border-fd-foreground aria-pressed:bg-fd-foreground aria-pressed:text-fd-background"
              >
                {name || 'All'}
              </button>
            ))}
          </div>
          <nav aria-label="Product documentation" className="mt-8 hidden border-t @4xl:block">
            {available.map(({ name, home }) => (
              <Link key={name} href={home} className="flex items-center justify-between border-b py-3 font-medium hover:bg-fd-muted">
                <ProductName name={name} />
                <span className="text-sm font-normal text-fd-muted-foreground">All {name} docs</span>
              </Link>
            ))}
          </nav>
        </div>

        <div aria-live="polite" className="group/tasks">
          <FilterContext value={{ query, product }}>{children}</FilterContext>
          {/* each task hides itself, so this shows when none are left */}
          <div className="border-t-2 border-fd-foreground py-8 group-has-[li]/tasks:hidden">
            <p className="text-lg font-medium">No tasks match</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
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
        </div>
      </div>
    </section>
  );
}

/** Tasks under a heading. */
export function TaskGroup({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="mb-10 not-has-[li]:hidden">
      <h3 className="border-b-2 border-fd-foreground pb-2 text-lg font-semibold">{title}</h3>
      <ul>
        <GroupContext value={title}>{children}</GroupContext>
      </ul>
    </section>
  );
}

/** Something to do, and the page that explains how. */
export function Task({ title, product, href }: { title: string; product: string; href: string }) {
  const filter = use(FilterContext);
  const text = `${use(GroupContext)} ${title} ${product}`.toLowerCase();
  const words = filter.query.toLowerCase().split(/\s+/);

  if (filter.product && filter.product !== product) return null;
  if (!words.every((word) => text.includes(word))) return null;

  return (
    <li>
      <Link
        href={href}
        className="group grid items-center gap-x-6 gap-y-1 border-b px-1 py-3.5 hover:bg-fd-muted @2xl:grid-cols-[minmax(0,1fr)_7.5rem_1rem]"
      >
        <span className="text-lg font-medium">{title}</span>
        <span className="text-sm font-medium">
          <ProductName name={product} />
        </span>
        <ArrowRight className="hidden size-4 text-fd-muted-foreground transition-transform group-hover:translate-x-1 @2xl:block" aria-hidden />
      </Link>
    </li>
  );
}
