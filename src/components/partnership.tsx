/**
 * The building blocks of the Strategic Partnership's page, `content/docs/strategic-partnership.mdx`.
 * The words and pictures stay in the page, so the builder can edit them. These only lay them out.
 */
import { ArrowRight, ArrowUpRight, FolderGit2 } from 'lucide-react';
import { Children, type CSSProperties, isValidElement, type ReactNode } from 'react';
import { colorVariable, findProductByName } from '@/lib/products';

interface Props {
  children: ReactNode;
}

/** Underlined links, for text outside `.prose`. Not headings, which link to themselves. */
const links =
  "[&_a:not([href^='#'])]:font-medium [&_a:not([href^='#'])]:underline [&_a:not([href^='#'])]:decoration-fd-primary/50 [&_a:not([href^='#'])]:underline-offset-4 hover:[&_a:not([href^='#'])]:decoration-fd-primary";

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

/** Logos on a white band, in dark mode too. The drawing has white logos for dark mode, so `scheme-light` keeps them in colour. */
export function Logos({ src, alt }: { src: string; alt: string }) {
  return (
    <div data-bleed className="not-prose border-b bg-white py-5 dark:bg-white/95">
      <div className="mx-auto max-w-6xl px-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing, which resizing would gain nothing */}
        <img src={src} alt={alt} className="h-12 w-auto scheme-light" />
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
    <div className="rounded-2xl bg-(--partnership) p-8 text-(--partnership-foreground) lg:row-span-2 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4">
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
            <span className="block h-full rounded-full bg-(--partnership)" style={{ width: `${(genotypes / most) * 100}%` }} />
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

/**
 * A crop's releases, as a timeline. Start each one with its date in bold.
 * Its links are DOIs: give each one the DOI itself as its text, such as `10.7910/DVN/CRSI0B`.
 */
export function Crop({ children }: Props) {
  return (
    <article
      className={[
        'rounded-2xl border bg-fd-card p-6 text-sm',
        '[&_h3]:text-xl [&_h3]:font-semibold [&>p]:mt-1.5 [&>p]:text-fd-muted-foreground',
        // a line down the side, with a dot for each release
        '[&>ul]:mt-6 [&>ul]:ms-1 [&>ul]:space-y-6 [&>ul]:border-s-2 [&>ul]:border-fd-primary/20',
        "[&>ul>li]:relative [&>ul>li]:ps-6 [&>ul>li]:before:absolute [&>ul>li]:before:-start-[7px] [&>ul>li]:before:top-1 [&>ul>li]:before:size-3 [&>ul>li]:before:rounded-full [&>ul>li]:before:border-2 [&>ul>li]:before:border-fd-card [&>ul>li]:before:bg-fd-primary [&>ul>li]:before:content-['']",
        '[&>ul>li>strong:first-child]:mb-1 [&>ul>li>strong:first-child]:block [&>ul>li>strong:first-child]:text-xs [&>ul>li>strong:first-child]:font-semibold [&>ul>li>strong:first-child]:tracking-wide [&>ul>li>strong:first-child]:text-fd-primary [&>ul>li>strong:first-child]:uppercase',
        // the datasets of a release, each in a box of its own
        '[&_ul_ul]:mt-3 [&_ul_ul]:space-y-2 [&_ul_ul>li]:rounded-lg [&_ul_ul>li]:bg-fd-muted [&_ul_ul>li]:p-3',
        // a DOI on a line of its own, as a button
        "[&_li_a]:mt-2 [&_li_a]:flex [&_li_a]:w-fit [&_li_a]:items-center [&_li_a]:gap-2 [&_li_a]:rounded-md [&_li_a]:border [&_li_a]:bg-fd-background [&_li_a]:px-2 [&_li_a]:py-1 [&_li_a]:font-mono [&_li_a]:text-xs [&_li_a]:transition-colors hover:[&_li_a]:border-fd-primary hover:[&_li_a]:text-fd-primary [&_li_a]:before:font-sans [&_li_a]:before:text-[0.65rem] [&_li_a]:before:font-semibold [&_li_a]:before:text-fd-muted-foreground [&_li_a]:before:content-['DOI'] [&_li_a]:after:content-['↗']",
      ].join(' ')}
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
 * A tool, with its picture on top and links to it at the bottom, styled like the cards on the docs' home page.
 * Our products, such as Pretzel, take their colour and icon from `src/products.config.ts`, and link to their docs.
 * Other tools are grey, and their `href` is their code on GitHub.
 */
export function Tool({ href, children }: Props & { href: string }) {
  // its heading is its name
  const all = Children.toArray(children);
  const heading = all.find(isValidElement<{ children?: ReactNode }>);
  const rest = all.filter((child) => child !== heading);
  const name = heading?.props.children;
  const product = typeof name === 'string' ? findProductByName(name) : undefined;
  const color = product ? `var(${colorVariable(product)})` : 'var(--color-fd-muted-foreground)';

  return (
    <article
      style={{ '--tool': color } as CSSProperties}
      className={[
        'group/tool relative flex flex-col overflow-hidden rounded-2xl border bg-fd-card p-5 text-sm transition-colors hover:border-(--tool)',
        links,
        '[&_h3]:text-xl [&_h3]:font-semibold [&>p:not(:has(img))]:text-fd-muted-foreground [&>p:not(:has(img))]:mt-2',
        // the picture, on a tint of the tool's colour
        '[&>p:has(img)]:order-first [&>p:has(img)]:-mx-5 [&>p:has(img)]:-mt-5 [&>p:has(img)]:mb-5 [&>p:has(img)]:bg-(--tool)/10 [&>p:has(img)]:px-5 [&>p:has(img)]:pt-5',
        '[&_img]:aspect-[16/9] [&_img]:w-full [&_img]:rounded-t-lg [&_img]:rounded-b-none [&_img]:border [&_img]:border-b-0 [&_img]:object-cover [&_img]:object-top',
      ].join(' ')}
    >
      {/* for tools without a picture */}
      <div className="order-first -mx-5 -mt-5 mb-5 flex aspect-[16/9] items-center justify-center bg-(--tool)/10 group-has-[img]/tool:hidden">
        <FolderGit2 className="size-12 text-(--tool) opacity-60" aria-hidden />
      </div>
      <div className="flex items-center gap-2.5">
        {product && <product.icon className="size-6 shrink-0 text-(--tool)" aria-hidden />}
        {heading}
      </div>
      {rest}
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex items-center gap-2 rounded-lg px-4 no-underline! py-2.5 font-medium transition ${
            product ? 'bg-(--tool) text-fd-background hover:opacity-90' : 'border hover:bg-fd-muted'
          }`}
        >
          {product ? `Open ${product.name}` : 'View on GitHub'}
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
        {product && (
          <a href={product.home} className="inline-flex items-center gap-1.5 font-medium text-(--tool) no-underline! hover:underline!">
            Read the docs <ArrowRight className="size-4" aria-hidden />
          </a>
        )}
      </div>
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
