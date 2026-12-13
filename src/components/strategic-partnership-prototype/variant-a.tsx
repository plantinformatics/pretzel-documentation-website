/** PROTOTYPE, throwaway. A: Impact report. Headline numbers first, then each area of work as a panel. */
import Link from 'fumadocs-core/link';
import { ArrowUpRight } from 'lucide-react';
import * as c from './content';
import { Doi, links, Pic } from './shared';

const most = Math.max(...c.crops.map(c.latestCount));

export function VariantA() {
  return (
    <div className={`${links} bg-fd-background`}>
      {/* banner with the title on it */}
      <header className="relative isolate overflow-hidden">
        <Pic picture={c.banner} sizes="100vw" priority className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
        <div className="mx-auto max-w-6xl px-6 pt-32 pb-12 text-white">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance md:text-6xl">{c.title}</h1>
          <p className="mt-5 max-w-3xl text-lg text-white/85">{c.lead}</p>
        </div>
      </header>

      <div className="border-b bg-white py-5 dark:bg-white/95">
        <div className="mx-auto max-w-6xl px-6">
          <Pic picture={c.logos} className="h-12 w-auto" />
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-20 px-6 py-16">
        {/* headline number and genotypes by crop */}
        <section className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div className="rounded-2xl bg-fd-primary p-8 text-fd-primary-foreground">
            <p className="text-sm font-medium tracking-wide uppercase opacity-80">{c.total.label}</p>
            <p className="mt-3 text-6xl font-bold tracking-tight tabular-nums">{c.total.value}</p>
            <Link href={c.passportLink.href} className="mt-6 inline-block !text-fd-primary-foreground">
              {c.passportLink.text}
            </Link>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">{c.headings.genotypes}</h2>
            <ul className="mt-6 space-y-3">
              {c.crops.map((crop) => (
                <li key={crop.name} className="grid grid-cols-[6rem_1fr_5rem] items-center gap-3 text-sm">
                  <span className="font-medium">{crop.name}</span>
                  <span className="h-3 overflow-hidden rounded-full bg-fd-muted">
                    <span className="block h-full rounded-full bg-fd-primary" style={{ width: `${(c.latestCount(crop) / most) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums">{c.latestCount(crop).toLocaleString('en-AU')}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-6">
          <Pic picture={c.goals} className="w-full rounded-xl border bg-white" sizes="(min-width: 1152px) 1104px, 100vw" />
          <div className="grid gap-6 text-fd-muted-foreground md:grid-cols-3">
            {c.intro.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </section>

        {/* releases, crop by crop */}
        <section>
          <div className="max-w-3xl space-y-4 text-fd-muted-foreground">
            {c.genotypeIntro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {c.crops.map((crop) => (
              <article key={crop.name} className="rounded-xl border bg-fd-card p-5">
                <h3 className="text-lg font-semibold">{crop.name}</h3>
                <p className="mt-1 text-sm text-fd-muted-foreground">{crop.array}</p>
                <ul className="mt-4 space-y-3 text-sm">
                  {crop.releases.map((release) => (
                    <li key={release.iso} className="border-s-2 border-fd-primary ps-3">
                      <p className="font-medium">{release.date}</p>
                      <p>
                        {release.text}
                        {release.doi && (
                          <>
                            : <Doi href={release.doi} />
                          </>
                        )}
                      </p>
                      {release.parts && (
                        <ul className="mt-2 list-disc space-y-1 ps-5">
                          {release.parts.map((part) => (
                            <li key={part.doi}>
                              {part.text}: <Doi href={part.doi} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold">{c.headings.tools}</h2>
          <div className="mt-4 max-w-3xl space-y-4 text-fd-muted-foreground">
            {c.toolsIntro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {c.tools.map((tool) => (
              <article key={tool.name} className="flex flex-col overflow-hidden rounded-xl border bg-fd-card">
                {tool.picture ? (
                  <Pic picture={tool.picture} className="aspect-[16/10] w-full border-b object-cover object-top" sizes="(min-width: 1024px) 360px, 100vw" />
                ) : (
                  <div className="aspect-[16/10] border-b bg-fd-muted" style={{ background: 'repeating-linear-gradient(135deg, var(--color-fd-muted) 0 12px, transparent 12px 24px)' }} />
                )}
                <div className="flex flex-1 flex-col gap-3 p-5 text-sm">
                  <h3 className="text-lg font-semibold" style={{ color: tool.color }}>
                    {tool.name}
                  </h3>
                  {tool.text.map((text, i) => (
                    <p key={i}>{text}</p>
                  ))}
                  {tool.name === 'Genolink' && (
                    <p>
                      <b>{c.passportExport.heading}.</b> {c.passportExport.text}
                    </p>
                  )}
                  <a href={tool.url} className="mt-auto inline-flex items-center gap-1 !no-underline">
                    {tool.url.replace('https://', '')} <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold">{c.headings.docs}</h2>
          <div className="mt-4 space-y-2 text-fd-muted-foreground">
            {c.docsIntro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <h3 className="mt-8 text-lg font-semibold">{c.headings.userStories}</h3>
          <p className="mt-2 max-w-3xl text-fd-muted-foreground">{c.userStoriesIntro}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {c.userStories.map((story) => (
              <Link key={story.href} href={story.href} className="group overflow-hidden rounded-xl border bg-fd-card !no-underline">
                <Pic picture={story.picture} className="aspect-[16/10] w-full border-b object-cover object-top" sizes="(min-width: 768px) 360px, 100vw" />
                <p className="p-4 text-sm">
                  <span className="text-fd-muted-foreground">{story.label} – </span>
                  <span className="font-medium group-hover:underline">{story.title}</span>
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {c.docSections.map((section) => (
              <div key={section.name} className="rounded-xl border p-5">
                <h3 className="font-semibold">{section.name}</h3>
                <p className="mt-2 text-sm text-fd-muted-foreground">{section.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-12 lg:grid-cols-[3fr_2fr]">
          <div>
            <h2 className="text-2xl font-semibold">{c.headings.community}</h2>
            <p className="mt-4 text-fd-muted-foreground">{c.communityIntro}</p>
            <ol className="mt-6 divide-y rounded-xl border text-sm">
              {c.sessions.map((session) => (
                <li key={session.iso} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
                  <span className="text-fd-muted-foreground tabular-nums">{session.date}</span>
                  <span>{session.text}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 space-y-2 text-sm text-fd-muted-foreground">
              {c.communityContact.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">{c.headings.workshops}</h2>
            <ol className="mt-6 space-y-4 text-sm">
              {c.workshops.map((workshop) => (
                <li key={workshop.iso} className="rounded-xl border p-4">
                  <p className="text-fd-muted-foreground">{workshop.date}</p>
                  <p className="mt-1 font-medium">{workshop.text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm">{c.workshopMaterials}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
