/** The building blocks of home pages, such as `content/docs/index.mdx` and `content/docs/Pretzel/index.mdx`. */
import Link from 'fumadocs-core/link';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import { colorVariable, findProductByName } from '@/lib/products';
import { FunderLogos } from './shared';

interface SectionProps {
  /** keeps old links to a heading on this page working */
  id?: string;
  children: ReactNode;
}

interface LinkProps {
  href: string;
  children: ReactNode;
}

/** The introduction, with a picture beside it. */
export function Hero({ children }: SectionProps) {
  return (
    <section className="not-prose grid items-center gap-10 xl:grid-cols-[5fr_6fr] [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:shadow-lg">
      {children}
    </section>
  );
}

export function HeroText({ children }: SectionProps) {
  return (
    <div className="[&_h1]:text-4xl [&_h1]:leading-[1.1] [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:text-balance md:[&_h1]:text-5xl [&>p]:mt-5 [&>p]:max-w-[46ch] [&>p]:text-lg [&>p]:text-fd-muted-foreground">
      {children}
    </div>
  );
}

export function Buttons({ children }: SectionProps) {
  return <div className="mt-7 flex flex-wrap gap-3">{children}</div>;
}

export function Button({ href, primary, children }: LinkProps & { primary?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 font-medium transition ${
        primary
          ? 'border-transparent bg-fd-primary text-fd-primary-foreground hover:opacity-90'
          : 'hover:bg-fd-muted'
      }`}
    >
      {children}
      {primary && <ArrowUpRight className="size-4" aria-hidden />}
    </Link>
  );
}

/** A row of our products. */
export function ProductCards({ children }: SectionProps) {
  return (
    <div className="not-prose @container mt-12">
      <ul className="grid gap-6 @4xl:grid-cols-3">{children}</ul>
    </div>
  );
}

/** A product from `src/products.config.ts`, with links to its docs and app. */
export function ProductCard({ name, image, alt, children }: { name: string; image: string; alt: string; children?: ReactNode }) {
  const product = findProductByName(name);
  if (!product) throw new Error(`There's no product called ${name}`);

  return (
    <li
      style={{ '--product': `var(${colorVariable(product)})` } as CSSProperties}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-fd-card transition-colors hover:border-(--product)"
    >
      <div className="bg-(--product)/10 px-5 pt-5">
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-lg border border-b-0">
          <Image src={image} alt={alt} fill sizes="(min-width: 1024px) 420px, 100vw" preload className="object-cover object-top" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="flex items-center gap-2.5 text-xl font-semibold">
          <product.icon className="size-6 text-(--product)" aria-hidden />
          {/* the whole card leads to the docs */}
          <Link href={product.home} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h2>
        <div className="mt-2 mb-5 text-fd-muted-foreground">{children}</div>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          {product.app && (
            <a
              href={product.app}
              target="_blank"
              rel="noreferrer"
              className="relative z-1 inline-flex items-center gap-2 rounded-lg bg-(--product) px-4 py-2.5 font-medium text-fd-background transition-opacity hover:opacity-90"
            >
              Open {name}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
          <span className="inline-flex items-center gap-1.5 font-medium text-(--product) group-hover:underline" aria-hidden>
            Read the docs <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </li>
  );
}

/** A row of places to start. */
export function Paths({ id, children }: SectionProps) {
  return (
    <section
      id={id}
      className="not-prose my-14 grid scroll-m-28 gap-8 sm:grid-cols-2 xl:grid-cols-4"
    >
      {children}
    </section>
  );
}

export function Path({ href, title, action, children }: LinkProps & { title: string; action: string }) {
  return (
    <Link
      href={href}
      className="group flex flex-col border-t-2 border-fd-foreground pt-4 transition-colors hover:border-fd-primary"
    >
      <span className="font-semibold">{title}</span>
      <div className="mt-1 mb-3 text-sm text-fd-muted-foreground">{children}</div>
      <span className="mt-auto text-sm font-medium text-fd-primary group-hover:underline">
        {action} →
      </span>
    </Link>
  );
}

/** The panel of news. */
export function News({ id, children }: SectionProps) {
  return (
    <section
      id={id}
      className="not-prose grid scroll-m-28 gap-10 rounded-xl bg-fd-muted p-6 md:grid-cols-2 md:p-8"
    >
      {children}
    </section>
  );
}

export function NewsItem({ id, children }: SectionProps) {
  return (
    <div
      id={id}
      className="scroll-m-28 text-sm [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&>p]:mt-3 [&>p]:text-fd-muted-foreground [&>p>a]:font-medium [&>p>a]:text-fd-primary [&>p>a]:underline-offset-4 [&>p>a]:hover:underline"
    >
      {children}
    </div>
  );
}

/** A file to download. */
export function FileLink({ href, type, children }: LinkProps & { type: string }) {
  return (
    <div>
      <Link
        href={href}
        className="inline-flex items-center gap-2.5 py-1.5 hover:text-fd-primary"
      >
        <Download className="size-4 shrink-0 text-fd-muted-foreground" aria-hidden />
        {children}
        <span className="text-xs text-fd-muted-foreground">{type}</span>
      </Link>
    </div>
  );
}

/** A page to read. */
export function GuideLink({ href, children }: LinkProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 border-b py-3 text-base hover:text-fd-primary"
    >
      {children}
      <ArrowRight className="ms-auto size-4 shrink-0 text-fd-muted-foreground" aria-hidden />
    </Link>
  );
}

/** Who is behind a product, followed by their logos. */
export function Funding({ id, children }: SectionProps) {
  return (
    <footer
      id={id}
      className="not-prose mt-16 flex scroll-m-28 flex-col gap-6 border-t pt-8 text-sm text-fd-muted-foreground md:flex-row md:items-center md:justify-between [&_a]:underline [&_a]:underline-offset-4 [&>p]:max-w-[52ch]"
    >
      {children}
      <FunderLogos />
    </footer>
  );
}
