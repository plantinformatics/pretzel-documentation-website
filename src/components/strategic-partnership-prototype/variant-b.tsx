/** PROTOTYPE, throwaway. B: Timeline. One stream of milestones, with the context fixed beside it. */
import Link from 'fumadocs-core/link';
import * as c from './content';
import { links, Pic } from './shared';
import { Timeline } from './timeline';

export function VariantB() {
  return (
    <div className={`${links} mx-auto grid max-w-6xl gap-12 px-6 py-12 lg:grid-cols-[22rem_1fr]`}>
      {/* the context, fixed while the timeline scrolls */}
      <aside className="space-y-6 lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:self-start lg:overflow-y-auto lg:pe-2">
        <Pic picture={c.logos} className="h-10 w-auto rounded bg-white p-1" />
        <h1 className="text-3xl font-bold tracking-tight text-balance">{c.title}</h1>
        <p className="text-fd-muted-foreground">{c.lead}</p>
        <div className="rounded-xl border p-5">
          <p className="text-sm text-fd-muted-foreground">{c.total.label}</p>
          <p className="text-5xl font-bold tracking-tight tabular-nums">{c.total.value}</p>
          <Link href={c.passportLink.href} className="mt-3 block text-sm">
            {c.passportLink.text}
          </Link>
        </div>
        <div className="space-y-3 text-sm text-fd-muted-foreground">
          {c.genotypeIntro.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
      </aside>

      <main className="min-w-0">
        <Pic picture={c.banner} priority className="h-40 w-full rounded-xl object-cover" sizes="(min-width: 1024px) 720px, 100vw" />
        <div className="mt-6 space-y-3 text-fd-muted-foreground">
          {c.intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <Pic picture={c.goals} className="mt-6 w-full rounded-xl border bg-white" sizes="(min-width: 1024px) 720px, 100vw" />

        <div className="mt-10">
          <Timeline />
        </div>

        <div className="mt-6 space-y-2 text-sm text-fd-muted-foreground">
          {c.communityContact.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          <p>{c.workshopMaterials}</p>
        </div>

        {/* what the milestones produced */}
        <section className="mt-16 border-t pt-10">
          <h2 className="text-2xl font-semibold">{c.headings.tools}</h2>
          <div className="mt-3 space-y-3 text-fd-muted-foreground">
            {c.toolsIntro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <dl className="mt-6 divide-y">
            {c.tools.map((tool) => (
              <div key={tool.name} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr]">
                <dt>
                  <a href={tool.url} className="text-lg font-semibold !no-underline" style={{ color: tool.color }}>
                    {tool.name}
                  </a>
                </dt>
                <dd className="space-y-2 text-sm">
                  {tool.text.map((text, i) => (
                    <p key={i}>{text}</p>
                  ))}
                  {tool.name === 'Genolink' && (
                    <p>
                      <b>{c.passportExport.heading}.</b> {c.passportExport.text}
                    </p>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12 border-t pt-10">
          <h2 className="text-2xl font-semibold">{c.headings.docs}</h2>
          <div className="mt-3 space-y-2 text-fd-muted-foreground">
            {c.docsIntro.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <h3 className="mt-6 font-semibold">{c.headings.userStories}</h3>
          <p className="mt-1 text-sm text-fd-muted-foreground">{c.userStoriesIntro}</p>
          <ul className="mt-4 space-y-2">
            {c.userStories.map((story) => (
              <li key={story.href}>
                {story.label} – <Link href={story.href}>{story.title}</Link>
              </li>
            ))}
          </ul>
          {c.docSections.map((section) => (
            <div key={section.name} className="mt-6">
              <h3 className="font-semibold">{section.name}</h3>
              <p className="mt-1 text-sm text-fd-muted-foreground">{section.text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
