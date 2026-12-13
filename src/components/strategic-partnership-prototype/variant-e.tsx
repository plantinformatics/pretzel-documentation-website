/** PROTOTYPE, throwaway. E: Year by year. A grid of years across and kinds of milestone down, then what came of them. */
import Link from 'fumadocs-core/link';
import * as c from './content';
import { Doi, links, Pic } from './shared';

const years = ['2023', '2024', '2025', '2026'];

interface Cell {
  iso: string;
  date: string;
  label?: string;
  text: string;
  doi?: string;
  parts?: { text: string; doi: string }[];
}

const rows: { name: string; color: string; items: Cell[] }[] = [
  {
    name: c.headings.genotypes,
    color: 'var(--genolink-color)',
    items: c.crops.flatMap((crop) => crop.releases.map((release) => ({ label: crop.name, ...release }))),
  },
  { name: c.headings.community, color: 'var(--pretzel-color)', items: c.sessions },
  { name: c.headings.workshops, color: 'var(--fairybread-color)', items: c.workshops },
];

const inYear = (items: Cell[], year: string) => items.filter((item) => item.iso.startsWith(year)).sort((a, b) => a.iso.localeCompare(b.iso));

function Milestone({ item, color }: { item: Cell; color: string }) {
  return (
    <li className="rounded-lg border bg-fd-background p-3 text-sm" style={{ borderTopColor: color, borderTopWidth: 3 }}>
      <p className="text-xs text-fd-muted-foreground">
        {item.date}
        {item.label && <b style={{ color }}> · {item.label}</b>}
      </p>
      <p className="mt-1">
        {item.text}
        {item.doi && ':'}
      </p>
      {item.doi && <Doi href={item.doi} />}
      {item.parts && (
        <ul className="mt-2 list-disc space-y-1 ps-4 text-xs">
          {item.parts.map((part) => (
            <li key={part.doi}>
              {part.text}: <Doi href={part.doi} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function VariantE() {
  return (
    <div className={links}>
      <header className="mx-auto grid max-w-[90rem] items-center gap-10 px-6 pt-12 lg:grid-cols-[3fr_2fr]">
        <div>
          <Pic picture={c.logos} className="h-11 w-auto rounded bg-white p-1" />
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-balance md:text-5xl">{c.title}</h1>
          <p className="mt-5 text-lg text-fd-muted-foreground">{c.lead}</p>
        </div>
        <div className="relative overflow-hidden rounded-2xl">
          <Pic picture={c.banner} priority className="h-56 w-full object-cover" sizes="(min-width: 1024px) 560px, 100vw" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-5 text-white">
            <p className="text-sm opacity-85">{c.total.label}</p>
            <p className="text-5xl font-bold tabular-nums">{c.total.value}</p>
          </div>
        </div>
      </header>

      {/* years across, kinds of milestone down */}
      <section className="mx-auto mt-14 max-w-[90rem] px-6">
        <div className="overflow-x-auto rounded-2xl border bg-fd-muted/40">
          <div className="grid min-w-[64rem] grid-cols-[11rem_repeat(4,1fr)]">
            <div className="border-b" />
            {years.map((year) => (
              <div key={year} className="border-b border-s px-4 py-3 text-2xl font-bold tabular-nums">
                {year}
              </div>
            ))}
            {rows.map((row) => (
              <div key={row.name} className="contents">
                <div className="border-b px-4 py-4 text-sm font-semibold" style={{ color: row.color }}>
                  {row.name}
                </div>
                {years.map((year) => (
                  <ol key={year} className="space-y-2 border-s border-b p-3">
                    {inYear(row.items, year).map((item) => (
                      <Milestone key={item.iso + item.text} item={item} color={row.color} />
                    ))}
                  </ol>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-2 text-sm text-fd-muted-foreground md:grid-cols-2">
          {c.communityContact.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          <p>{c.workshopMaterials}</p>
          <p>
            <Link href={c.passportLink.href}>{c.passportLink.text}</Link>
          </p>
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-6xl gap-10 px-6 lg:grid-cols-2">
        <div className="space-y-4">
          {c.intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <div className="space-y-4 text-fd-muted-foreground">
          {c.genotypeIntro.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          <p>{c.communityIntro}</p>
        </div>
        <Pic picture={c.goals} className="w-full rounded-xl border bg-white lg:col-span-2" sizes="(min-width: 1152px) 1104px, 100vw" />
        <div className="grid gap-4 text-sm sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
          {c.crops.map((crop) => (
            <p key={crop.name}>
              <b>{crop.name}.</b> <span className="text-fd-muted-foreground">{crop.array}</span>
            </p>
          ))}
        </div>
      </section>

      {/* what came of it */}
      <section className="mt-16 border-y bg-fd-muted/40 py-14">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-semibold">{c.headings.tools}</h2>
          <div className="mt-3 max-w-3xl space-y-3 text-fd-muted-foreground">
            {c.toolsIntro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-[90rem] snap-x gap-5 overflow-x-auto px-6 pb-4">
          {c.tools.map((tool) => (
            <article key={tool.name} className="w-80 shrink-0 snap-start rounded-xl border bg-fd-background p-5 text-sm">
              <h3 className="text-lg font-semibold" style={{ color: tool.color }}>
                <a href={tool.url} className="!no-underline">
                  {tool.name}
                </a>
              </h3>
              {tool.picture && <Pic picture={tool.picture} className="mt-3 aspect-video w-full rounded-md border object-cover object-top" sizes="320px" />}
              <div className="mt-3 space-y-2">
                {tool.text.map((text, i) => (
                  <p key={i}>{text}</p>
                ))}
                {tool.name === 'Genolink' && (
                  <p>
                    <b>{c.passportExport.heading}.</b> {c.passportExport.text}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <h2 className="text-2xl font-semibold">{c.headings.docs}</h2>
        <div className="mt-3 space-y-2 text-fd-muted-foreground">
          {c.docsIntro.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            <h3 className="font-semibold">{c.headings.userStories}</h3>
            <p className="mt-1 text-sm text-fd-muted-foreground">{c.userStoriesIntro}</p>
            <ol className="mt-4 space-y-3">
              {c.userStories.map((story) => (
                <li key={story.href} className="flex items-center gap-4">
                  <Pic picture={story.picture} className="h-16 w-24 shrink-0 rounded border object-cover object-top" sizes="96px" />
                  <span>
                    <span className="text-sm text-fd-muted-foreground">{story.label} – </span>
                    <Link href={story.href}>{story.title}</Link>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-6">
            {c.docSections.map((section) => (
              <div key={section.name}>
                <h3 className="font-semibold">{section.name}</h3>
                <p className="mt-1 text-sm text-fd-muted-foreground">{section.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
