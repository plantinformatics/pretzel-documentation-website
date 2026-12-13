/** PROTOTYPE, throwaway. D: Story. A long read: big type, full-width pictures, and the tools zig-zagging down the page. */
import Link from 'fumadocs-core/link';
import * as c from './content';
import { Doi, links, Pic } from './shared';

const narrow = 'mx-auto max-w-3xl px-6';
const wide = 'mx-auto max-w-6xl px-6';

function Chapter({ number, title }: { number: number; title: string }) {
  return (
    <div className={`${narrow} pt-24 pb-8`}>
      <p className="font-mono text-sm text-fd-primary">{String(number).padStart(2, '0')}</p>
      <h2 className="mt-2 font-serif text-4xl font-semibold tracking-tight md:text-5xl">{title}</h2>
    </div>
  );
}

export function VariantD() {
  return (
    <article className={links}>
      <header className="relative grid min-h-[min(80vh,44rem)] place-items-end overflow-hidden">
        <Pic picture={c.banner} sizes="100vw" priority className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-fd-background via-fd-background/30 to-transparent" />
        <div className={`${narrow} relative w-full pb-16`}>
          <h1 className="font-serif text-5xl leading-[1.05] font-semibold tracking-tight text-balance md:text-7xl">{c.title}</h1>
        </div>
      </header>

      <div className={`${narrow} space-y-8`}>
        <Pic picture={c.logos} className="h-12 w-auto rounded bg-white p-1.5" />
        <p className="font-serif text-2xl leading-relaxed md:text-3xl">{c.lead}</p>
      </div>

      <figure className={`${wide} mt-16`}>
        <Pic picture={c.goals} className="w-full rounded-2xl border bg-white" sizes="(min-width: 1152px) 1104px, 100vw" />
      </figure>

      <div className={`${narrow} mt-16 space-y-6 text-lg leading-relaxed`}>
        {c.intro.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>

      <Chapter number={1} title={c.headings.genotypes} />
      <div className={`${narrow} space-y-6 text-lg leading-relaxed`}>
        {c.genotypeIntro.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </div>
      {/* a pull quote */}
      <div className={`${narrow} my-14 border-y py-10 text-center`}>
        <p className="font-serif text-7xl font-semibold tracking-tight tabular-nums md:text-8xl">{c.total.value}</p>
        <p className="mt-3 text-lg text-fd-muted-foreground italic">{c.total.label}</p>
        <Link href={c.passportLink.href} className="mt-4 inline-block">
          {c.passportLink.text}
        </Link>
      </div>
      <div className={`${narrow} space-y-12`}>
        {c.crops.map((crop) => (
          <section key={crop.name}>
            <h3 className="font-serif text-2xl font-semibold">{crop.name}</h3>
            <p className="mt-2 text-fd-muted-foreground">{crop.array}</p>
            <ul className="mt-4 space-y-4">
              {crop.releases.map((release) => (
                <li key={release.iso}>
                  <span className="font-semibold">{release.date}</span> — {release.text}
                  {release.doi && (
                    <>
                      : <Doi href={release.doi} />
                    </>
                  )}
                  {release.parts && (
                    <ul className="mt-2 list-disc space-y-1 ps-6">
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
          </section>
        ))}
      </div>

      <Chapter number={2} title={c.headings.tools} />
      <div className={`${narrow} space-y-6 text-lg leading-relaxed`}>
        {c.toolsIntro.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </div>
      <div className={`${wide} mt-16 space-y-24`}>
        {c.tools.map((tool, i) => (
          <section key={tool.name} className={`grid items-center gap-10 ${tool.picture ? 'lg:grid-cols-2' : ''}`}>
            {tool.picture && (
              <Pic picture={tool.picture} className={`w-full rounded-2xl border shadow-xl ${i % 2 ? 'lg:order-2' : ''}`} sizes="(min-width: 1024px) 540px, 100vw" />
            )}
            <div className={tool.picture ? '' : 'mx-auto max-w-3xl'}>
              <h3 className="font-serif text-3xl font-semibold" style={{ color: tool.color }}>
                {tool.name}
              </h3>
              <a href={tool.url} className="mt-1 inline-block text-sm">
                {tool.url}
              </a>
              <div className="mt-4 space-y-4 text-lg leading-relaxed">
                {tool.text.map((text, j) => (
                  <p key={j}>{text}</p>
                ))}
                {tool.name === 'Genolink' && (
                  <>
                    <h4 className="pt-2 font-semibold">{c.passportExport.heading}</h4>
                    <p>{c.passportExport.text}</p>
                  </>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>

      <Chapter number={3} title={c.headings.docs} />
      <div className={`${narrow} space-y-4 text-lg`}>
        {c.docsIntro.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
        <h3 className="pt-6 font-serif text-2xl font-semibold">{c.headings.userStories}</h3>
        <p className="leading-relaxed">{c.userStoriesIntro}</p>
      </div>
      <div className={`${wide} mt-10 grid gap-8 md:grid-cols-3`}>
        {c.userStories.map((story) => (
          <Link key={story.href} href={story.href} className="group !no-underline">
            <Pic picture={story.picture} className="aspect-[4/3] w-full rounded-xl border object-cover object-top" sizes="(min-width: 768px) 360px, 100vw" />
            <p className="mt-3 text-sm text-fd-muted-foreground">{story.label}</p>
            <p className="font-serif text-xl font-semibold group-hover:underline">{story.title}</p>
          </Link>
        ))}
      </div>
      <div className={`${narrow} mt-12 space-y-6 text-lg`}>
        {c.docSections.map((section) => (
          <div key={section.name}>
            <h3 className="font-serif text-2xl font-semibold">{section.name}</h3>
            <p className="mt-2">{section.text}</p>
          </div>
        ))}
      </div>

      <Chapter number={4} title={c.headings.community} />
      <div className={`${narrow} text-lg leading-relaxed`}>
        <p>{c.communityIntro}</p>
        <ol className="mt-8 columns-1 gap-10 text-base md:columns-2">
          {c.sessions.map((session) => (
            <li key={session.iso} className="mb-5 break-inside-avoid">
              <p className="text-sm text-fd-muted-foreground">{session.date}</p>
              <p className="font-medium">{session.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 space-y-3 text-base text-fd-muted-foreground">
          {c.communityContact.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
      </div>

      <Chapter number={5} title={c.headings.workshops} />
      <div className={`${narrow} pb-24 text-lg`}>
        <ol className="space-y-4">
          {c.workshops.map((workshop) => (
            <li key={workshop.iso}>
              <span className="font-semibold">{workshop.date}</span> — {workshop.text}
            </li>
          ))}
        </ol>
        <p className="mt-6">{c.workshopMaterials}</p>
      </div>
    </article>
  );
}
