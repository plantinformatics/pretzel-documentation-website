/**
 * The building blocks of the Strategic Partnership's page, `content/docs/strategic-partnership.mdx`.
 * The words and pictures stay in the page, so the builder can edit them. These only lay them out.
 */
import { ArrowUpRight } from 'lucide-react';
import { Children, type CSSProperties, isValidElement, type ReactNode } from 'react';
import { colorVariable, findProductByName } from '@/lib/products';

interface Props {
  children: ReactNode;
}

/** Underlined links, for text outside `.prose`. Not headings, which link to themselves. */
const links =
  "[&_a:not([href^='#'])]:font-medium [&_a:not([href^='#'])]:underline [&_a:not([href^='#'])]:decoration-fd-primary/50 [&_a:not([href^='#'])]:underline-offset-4 hover:[&_a:not([href^='#'])]:decoration-fd-primary";

/** DOIs in a smaller, fixed-width font, so long ones fit. */
const dois = "[&_a[href*='doi.org']]:font-mono [&_a[href*='doi.org']]:text-[0.85em] [&_a[href*='doi.org']]:break-all";

/** The title and introduction, on a picture as wide as the screen. */
export function Banner({ image, alt, children }: Props & { image: string; alt: string }) {
  return (
    <header data-bleed className="not-prose relative isolate overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- it covers the banner, whatever its size */}
      <img src={image} alt={alt} className="absolute inset-0 -z-10 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-12 text-white [&_h1]:max-w-3xl [&_h1]:text-4xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:text-balance md:[&_h1]:text-6xl [&_p]:mt-5 [&_p]:max-w-3xl [&_p]:text-lg [&_p]:text-white/85">
        {children}
      </div>
    </header>
  );
}

/** Logos on a white band, which they need in dark mode too. */
export function Logos({ src, alt }: { src: string; alt: string }) {
  return (
    <div data-bleed className="not-prose border-b bg-white py-5 dark:bg-white/95">
      <div className="mx-auto max-w-6xl px-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing, which resizing would gain nothing */}
        <img src={src} alt={alt} className="h-12 w-auto" />
      </div>
    </div>
  );
}

/** The total beside the chart of genotypes by crop. */
export function Headline({ children }: Props) {
  return <section className="not-prose my-16 grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_2fr] [&_h2]:text-2xl [&_h2]:font-semibold">{children}</section>;
}

/** The headline number, and what to read next. */
export function Total({ label, value, children }: Props & { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-fd-primary p-8 text-fd-primary-foreground lg:row-span-2 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4">
      <p className="text-sm font-medium tracking-wide uppercase opacity-80">{label}</p>
      <p className="mt-3 text-6xl font-bold tracking-tight tabular-nums">{value}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

/** How many genotypes a crop has, as of its latest release. */
export function CropBar({ genotypes }: { crop: string; genotypes: number }) {
  return <>{genotypes}</>;
}

/** A bar for each `<CropBar>`, longest for the crop with the most genotypes. */
export function CropChart({ children }: Props) {
  const bars = Children.toArray(children)
    .filter(isValidElement<{ crop: string; genotypes: number }>)
    .map(({ props }) => props);
  const most = Math.max(...bars.map(({ genotypes }) => genotypes));

  return (
    <ul className="space-y-3">
      {bars.map(({ crop, genotypes }) => (
        <li key={crop} className="grid grid-cols-[6rem_1fr_5rem] items-center gap-3 text-sm">
          <span className="font-medium">{crop}</span>
          <span className="h-3 overflow-hidden rounded-full bg-fd-muted">
            <span className="block h-full rounded-full bg-fd-primary" style={{ width: `${(genotypes / most) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums">{genotypes.toLocaleString('en-AU')}</span>
        </li>
      ))}
    </ul>
  );
}

/** A picture, with paragraphs in columns under it. */
export function Goals({ children }: Props) {
  return (
    <section className="not-prose my-16 grid gap-6 text-fd-muted-foreground md:grid-cols-3 [&>:first-child]:col-span-full [&>:first-child>*]:w-full [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:bg-white">
      {children}
    </section>
  );
}

/** A grid of `<Crop>` cards. */
export function Crops({ children }: Props) {
  return <div className="not-prose mt-8 mb-16 grid gap-4 md:grid-cols-2">{children}</div>;
}

/** A crop's releases. Start each one with its date in bold, which goes on a line of its own. */
export function Crop({ children }: Props) {
  return (
    <article
      className={`rounded-xl border bg-fd-card p-5 text-sm ${links} ${dois} [&_h3]:text-lg [&_h3]:font-semibold [&>p]:mt-1 [&>p]:text-fd-muted-foreground [&>ul]:mt-4 [&>ul]:space-y-3 [&>ul>li]:border-s-2 [&>ul>li]:border-fd-primary [&>ul>li]:ps-3 [&>ul>li>strong:first-child]:block [&_ul_ul]:mt-2 [&_ul_ul]:list-disc [&_ul_ul]:space-y-1 [&_ul_ul]:ps-5`}
    >
      {children}
    </article>
  );
}

/** A grid of `<Tool>` cards. */
export function Tools({ children }: Props) {
  return <div className="not-prose mt-8 mb-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

/**
 * A tool, with its picture on top and a link to it at the bottom.
 * Our products, such as Pretzel, take their colour from `src/products.config.ts`.
 */
export function Tool({ href, children }: Props & { href: string }) {
  // its heading is its name
  const name = Children.toArray(children).find(isValidElement<{ children?: ReactNode }>)?.props.children;
  const product = typeof name === 'string' ? findProductByName(name) : undefined;

  return (
    <article
      style={product ? ({ '--tool': `var(${colorVariable(product)})` } as CSSProperties) : undefined}
      className={`group/tool flex flex-col gap-3 overflow-hidden rounded-xl border bg-fd-card p-5 text-sm ${links} [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-(--tool,inherit) [&_h4]:font-semibold [&>p:has(img)]:order-first [&>p:has(img)]:-mx-5 [&>p:has(img)]:-mt-5 [&_img]:aspect-[16/10] [&_img]:w-full [&_img]:rounded-none [&_img]:border-b [&_img]:object-cover [&_img]:object-top`}
    >
      {/* a pattern, for tools without a picture */}
      <div
        className="order-first -mx-5 -mt-5 aspect-[16/10] border-b group-has-[img]/tool:hidden"
        style={{ background: 'repeating-linear-gradient(135deg, var(--color-fd-muted) 0 12px, transparent 12px 24px)' }}
      />
      {children}
      <a href={href} className="mt-auto inline-flex items-center gap-1 !no-underline">
        {href.replace(/^https:\/\/|\/$/g, '')} <ArrowUpRight className="size-4" aria-hidden />
      </a>
    </article>
  );
}

/** A row of `<Story>` cards. */
export function Stories({ children }: Props) {
  return <div className="not-prose mt-6 grid gap-6 md:grid-cols-3">{children}</div>;
}

/** A User Story, with its picture on top. The link in its text opens it from anywhere on the card. */
export function Story({ children }: Props) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border bg-fd-card text-sm [&>p:not(:has(img))]:p-4 [&>p:not(:has(img))]:text-fd-muted-foreground [&_a]:font-medium [&_a]:text-fd-foreground [&_a]:after:absolute [&_a]:after:inset-0 hover:[&_a]:underline [&>p:has(img)]:order-first [&_img]:aspect-[16/10] [&_img]:w-full [&_img]:rounded-none [&_img]:border-b [&_img]:object-cover [&_img]:object-top">
      {children}
    </article>
  );
}

/** Boxes side by side. */
export function Boxes({ children }: Props) {
  return <div className="not-prose mt-6 mb-16 grid gap-6 md:grid-cols-2">{children}</div>;
}

export function Box({ children }: Props) {
  return (
    <div className={`rounded-xl border p-5 text-sm ${links} [&_h3]:text-base [&_h3]:font-semibold [&_p]:mt-2 [&_p]:text-fd-muted-foreground`}>
      {children}
    </div>
  );
}

/** Two columns, the first wider. */
export function Columns({ children }: Props) {
  return <section className="my-16 grid gap-x-12 lg:grid-cols-[3fr_2fr] [&_h2]:mt-0">{children}</section>;
}

export function Column({ children }: Props) {
  return <div>{children}</div>;
}

/**
 * A list of things that happened, one row each. Start each item with its date in bold.
 * `cards` shows each one in a box instead.
 */
export function Events({ cards, children }: Props & { cards?: boolean }) {
  const layout = cards
    ? '[&_ul]:space-y-4 [&_li]:rounded-xl [&_li]:border [&_li]:p-4 [&_li]:font-medium [&_li>strong:first-child]:block [&_li>strong:first-child]:font-normal [&_li>strong:first-child]:text-fd-muted-foreground'
    : '[&_ul]:divide-y [&_ul]:rounded-xl [&_ul]:border [&_li]:grid [&_li]:gap-1 [&_li]:px-4 [&_li]:py-3 sm:[&_li]:grid-cols-[10rem_1fr] [&_li>strong:first-child]:font-normal [&_li>strong:first-child]:text-fd-muted-foreground [&_li>strong:first-child]:tabular-nums';

  return <div className={`not-prose my-6 text-sm [&_li]:m-0 ${layout}`}>{children}</div>;
}
