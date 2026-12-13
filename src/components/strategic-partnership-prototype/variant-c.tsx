'use client';
/** PROTOTYPE, throwaway. C: Dashboard. One screen, with a tab for each area and a list-and-detail view inside. */
import Link from 'fumadocs-core/link';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import * as c from './content';
import { Doi, links, Pic } from './shared';

const tabs = ['Overview', c.headings.genotypes, c.headings.tools, c.headings.docs, c.headings.community, c.headings.workshops];

export function VariantC() {
  const [tab, setTab] = useState(tabs[0]);

  return (
    <div className={`${links} flex min-h-screen flex-col bg-fd-muted/40`}>
      <header className="border-b bg-fd-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-6 pt-6">
          <h1 className="text-xl font-bold tracking-tight">{c.title}</h1>
          <Pic picture={c.logos} className="ms-auto h-9 w-auto rounded bg-white p-1" />
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-6 pt-4" role="tablist">
          {tabs.map((name) => (
            <button
              key={name}
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={`shrink-0 border-b-2 px-3 pb-3 text-sm font-medium ${tab === name ? 'border-fd-primary text-fd-foreground' : 'border-transparent text-fd-muted-foreground hover:text-fd-foreground'}`}
            >
              {name}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        {tab === 'Overview' && <Overview go={setTab} />}
        {tab === c.headings.genotypes && <Genotypes />}
        {tab === c.headings.tools && <Tools />}
        {tab === c.headings.docs && <Docs />}
        {tab === c.headings.community && <Dated intro={c.communityIntro} items={c.sessions} after={c.communityContact} />}
        {tab === c.headings.workshops && <Dated items={c.workshops} after={[c.workshopMaterials]} />}
      </main>
    </div>
  );
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border bg-fd-background p-5 ${className}`}>{children}</div>;
}

function Overview({ go }: { go: (tab: string) => void }) {
  const tiles = [
    [c.headings.genotypes, c.total.value, c.total.label],
    [c.headings.tools, String(c.tools.length), c.tools.map((tool) => tool.name).join(', ')],
    [c.headings.community, String(c.sessions.length), `${c.sessions[0].date} – ${c.sessions.at(-1)!.date}`],
    [c.headings.workshops, String(c.workshops.length), `${c.workshops[0].date} – ${c.workshops.at(-1)!.date}`],
  ];
  return (
    <div className="grid gap-5 lg:grid-cols-4">
      {tiles.map(([tab, value, note]) => (
        <button key={tab} onClick={() => go(tab)} className="rounded-xl border bg-fd-background p-5 text-start transition hover:border-fd-primary">
          <p className="text-sm text-fd-muted-foreground">{tab}</p>
          <p className="mt-2 text-4xl font-bold tabular-nums">{value}</p>
          <p className="mt-2 text-xs text-fd-muted-foreground">{note}</p>
        </button>
      ))}
      <Panel className="lg:col-span-2">
        <Pic picture={c.banner} priority className="h-32 w-full rounded-lg object-cover" sizes="600px" />
        <p className="mt-4 font-medium">{c.lead}</p>
        {c.intro.map((text) => (
          <p key={text} className="mt-3 text-sm text-fd-muted-foreground">
            {text}
          </p>
        ))}
      </Panel>
      <Panel className="self-start lg:col-span-2">
        <Pic picture={c.goals} className="w-full rounded-lg bg-white" sizes="600px" />
      </Panel>
    </div>
  );
}

function Genotypes() {
  const [name, setName] = useState(c.crops[0].name);
  const crop = c.crops.find((crop) => crop.name === name)!;
  return (
    <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
      <div className="space-y-5">
        <Panel>
          <p className="text-sm text-fd-muted-foreground">{c.total.label}</p>
          <p className="text-4xl font-bold tabular-nums">{c.total.value}</p>
        </Panel>
        <nav className="overflow-hidden rounded-xl border bg-fd-background">
          {c.crops.map((item) => (
            <button
              key={item.name}
              onClick={() => setName(item.name)}
              className={`flex w-full items-center justify-between border-b px-4 py-3 text-sm last:border-b-0 ${item.name === name ? 'bg-fd-primary/10 font-semibold text-fd-primary' : 'hover:bg-fd-muted'}`}
            >
              {item.name}
              <span className="tabular-nums">{c.latestCount(item).toLocaleString('en-AU')}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="space-y-5">
        <Panel>
          <h2 className="text-xl font-semibold">{crop.name}</h2>
          <p className="mt-1 text-sm text-fd-muted-foreground">{crop.array}</p>
          <table className="mt-5 w-full text-sm">
            <tbody className="divide-y">
              {crop.releases.map((release) => (
                <tr key={release.iso} className="align-top">
                  <td className="w-44 py-3 pe-4 text-fd-muted-foreground">{release.date}</td>
                  <td className="py-3">
                    <p>{release.text}</p>
                    {release.doi && <Doi href={release.doi} />}
                    {release.parts && (
                      <ul className="mt-2 list-disc space-y-1 ps-5">
                        {release.parts.map((part) => (
                          <li key={part.doi}>
                            {part.text}: <Doi href={part.doi} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel className="space-y-3 text-sm text-fd-muted-foreground">
          {c.genotypeIntro.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          <p>
            <Link href={c.passportLink.href}>{c.passportLink.text}</Link>
          </p>
        </Panel>
      </div>
    </div>
  );
}

function Tools() {
  const [name, setName] = useState(c.tools[0].name);
  const tool = c.tools.find((tool) => tool.name === name)!;
  return (
    <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
      <div className="space-y-5">
        <nav className="overflow-hidden rounded-xl border bg-fd-background">
          {c.tools.map((item) => (
            <button
              key={item.name}
              onClick={() => setName(item.name)}
              className={`flex w-full items-center gap-3 border-b px-4 py-3 text-sm last:border-b-0 ${item.name === name ? 'bg-fd-primary/10 font-semibold' : 'hover:bg-fd-muted'}`}
            >
              <span className="size-2.5 rounded-full" style={{ background: item.color ?? 'var(--color-fd-muted-foreground)' }} />
              {item.name}
            </button>
          ))}
        </nav>
        <Panel className="space-y-3 text-sm text-fd-muted-foreground">
          {c.toolsIntro.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </Panel>
      </div>
      <Panel>
        <div className="flex flex-wrap items-baseline gap-x-4">
          <h2 className="text-2xl font-semibold" style={{ color: tool.color }}>
            {tool.name}
          </h2>
          <a href={tool.url} className="inline-flex items-center gap-1 text-sm">
            {tool.url} <ArrowUpRight className="size-4" />
          </a>
        </div>
        <div className="mt-3 max-w-3xl space-y-3">
          {tool.text.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          {tool.name === 'Genolink' && (
            <>
              <h3 className="pt-2 font-semibold">{c.passportExport.heading}</h3>
              <p>{c.passportExport.text}</p>
            </>
          )}
        </div>
        {tool.picture && <Pic picture={tool.picture} className="mt-5 w-full rounded-lg border" sizes="(min-width: 1024px) 900px, 100vw" />}
      </Panel>
    </div>
  );
}

function Docs() {
  return (
    <div className="space-y-5">
      <Panel className="space-y-2">
        {c.docsIntro.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">{c.headings.userStories}</h2>
        <p className="mt-1 text-sm text-fd-muted-foreground">{c.userStoriesIntro}</p>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {c.userStories.map((story) => (
            <Link key={story.href} href={story.href} className="overflow-hidden rounded-lg border !no-underline hover:border-fd-primary">
              <Pic picture={story.picture} className="aspect-video w-full object-cover object-top" sizes="400px" />
              <p className="p-3 text-sm">
                <span className="text-fd-muted-foreground">{story.label} – </span>
                {story.title}
              </p>
            </Link>
          ))}
        </div>
      </Panel>
      <div className="grid gap-5 md:grid-cols-2">
        {c.docSections.map((section) => (
          <Panel key={section.name}>
            <h2 className="text-lg font-semibold">{section.name}</h2>
            <p className="mt-1 text-sm text-fd-muted-foreground">{section.text}</p>
          </Panel>
        ))}
      </div>
    </div>
  );
}

function Dated({ intro, items, after }: { intro?: string; items: c.Session[]; after: React.ReactNode[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <Panel className="p-0">
        <table className="w-full text-sm">
          <tbody className="divide-y">
            {[...items].reverse().map((item) => (
              <tr key={item.iso}>
                <td className="w-48 px-5 py-3 text-fd-muted-foreground tabular-nums">{item.date}</td>
                <td className="px-5 py-3">{item.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <Panel className="space-y-3 self-start text-sm text-fd-muted-foreground">
        {intro && <p>{intro}</p>}
        {after.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </Panel>
    </div>
  );
}
