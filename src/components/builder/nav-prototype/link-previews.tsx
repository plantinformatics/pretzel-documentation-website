'use client';

// PROTOTYPE. What a link to this page will look like when someone shares it.
import { Geist } from 'next/font/google';
import icon from '@/app/icon.svg';
import { type Draft, draftPath, readSetting } from '@/builder/page-file';
import { LinkPicture } from '@/components/link-picture';
import { imageSize, previewText } from '@/lib/link-preview';
import { siteName, siteUrl } from '@/lib/site';

/** The font Next.js draws the real picture in. */
const pictureFont = Geist({ subsets: ['latin'], weight: '400', preload: false });

const host = new URL(siteUrl).host;

function preview(draft: Draft) {
  const title = draft.title.trim() || 'Untitled page';
  const description = readSetting(draft.settings, 'description') || undefined;
  const slugs = draftPath({ ...draft, fileName: draft.fileName || 'untitled' }).replace(/(^|\/)index\.mdx$|\.mdx$/, '').split('/').filter(Boolean);
  // this page has its own picture, and leaves off the site's name. See src/app/strategic-partnership.
  if (draft.path === 'strategic-partnership.mdx') return { title, description, site: title, photo: '/strategic-partnership/opengraph-image/' };
  return { ...previewText({ slugs, url: `/${slugs.join('/')}`, data: { title, description } }), site: siteName };
}

/** The page's picture, drawn as wide as `width`. */
function Picture({ title, subtitle = '', photo, width }: { title: string; subtitle?: string; photo?: string; width: number }) {
  return (
    <div aria-hidden className={`${pictureFont.className} shrink-0 overflow-hidden`} style={{ width, height: (width * imageSize.height) / imageSize.width }}>
      <div style={{ ...imageSize, transform: `scale(${width / imageSize.width})`, transformOrigin: 'top left' }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- it's already the right size
          <img src={photo} alt="" className="size-full object-cover" />
        ) : (
          <LinkPicture title={title} subtitle={subtitle} sprout={icon.src} />
        )}
      </div>
    </div>
  );
}

export function LinkPreviews({ draft }: { draft: Draft }) {
  const { description, site, ...page } = preview(draft);
  const name = 'mb-1.5 text-xs text-neutral-500 dark:text-neutral-400';

  return (
    <section aria-label="When someone shares a link" className="flex flex-col gap-5">
      <h2 className="text-[13px]/[18px] font-medium">When someone shares a link</h2>

      <div>
        <p className={name}>Teams</p>
        <div className="flex overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-[#292929]">
          {/* Teams only shows the middle of the picture */}
          <div className="flex h-29 w-29 shrink-0 justify-center overflow-hidden">
            <Picture {...page} width={221} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col p-3 font-[Segoe_UI,system-ui,sans-serif]">
            <p className="line-clamp-2 text-sm font-semibold text-[#242424] dark:text-white">{page.title}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-[#424242] dark:text-[#d6d6d6]">{description}</p>
            <p className="mt-auto truncate text-xs text-[#616161] dark:text-[#adadad]">{host}</p>
          </div>
        </div>
      </div>

      <div>
        <p className={name}>Slack</p>
        <div className="flex gap-3 font-[Lato,system-ui,sans-serif] text-[15px]/[22px]">
          <span aria-hidden className="w-1 shrink-0 rounded-full bg-[#dddddd] dark:bg-[#4a4a4d]" />
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-bold text-[#1d1c1d] dark:text-[#d1d2d3]">
              {/* eslint-disable-next-line @next/next/no-img-element -- a small icon */}
              <img src={icon.src} alt="" className="size-4 rounded-sm" />
              <span className="truncate">{site}</span>
            </p>
            <p className="font-bold text-[#1264a3] dark:text-[#1d9bd1]">{page.title}</p>
            <p className="line-clamp-4 text-[#1d1c1d] dark:text-[#d1d2d3]">{description}</p>
            <div className="mt-2 w-fit overflow-hidden rounded-lg border border-black/10 dark:border-white/10">
              <Picture {...page} width={320} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
