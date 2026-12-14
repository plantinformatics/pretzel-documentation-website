import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { Tab, Tabs, type TabProps } from 'fumadocs-ui/components/tabs';
import defaultComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { ComponentProps, ReactNode } from 'react';
import { GuideContents } from './guide-contents';
import * as homeComponents from './home';
import { PageCard } from './page-card';
import * as partnershipComponents from './partnership';
import { ContactLink, FunderLogos } from './shared';
import { Task, TaskGroup, Tasks } from './tasks';

/** Images open full-size when clicked. */
function PageImage({ src, alt = '', width, height, ...props }: ComponentProps<'img'>) {
  if (typeof src !== 'string') return null;
  if (!width || !height) {
    // eslint-disable-next-line @next/next/no-img-element -- its size is unknown
    return <img src={src} alt={alt} loading="lazy" {...props} />;
  }
  // resizing an animation or a drawing would break it or gain nothing
  const options: object = { unoptimized: /\.(gif|svg)$/i.test(src) };

  return (
    <ImageZoom
      {...props}
      {...options}
      src={src}
      alt={alt}
      width={Number(width)}
      height={Number(height)}
      className="rounded-lg"
    />
  );
}

/** The call to action at the bottom of a card. */
function CardAction({ children }: { children: ReactNode }) {
  return <span className="mt-2 block font-medium text-fd-primary">{children} →</span>;
}

/** Hidden tabs stay in the page, so browsers and search engines can find their text. */
function KeptTab(props: TabProps) {
  return <Tab keepMounted {...props} />;
}

/** A YouTube video. The `id` is the last part of its address. */
function YouTube({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      src={`https://www.youtube.com/embed/${id}`}
      title={title}
      loading="lazy"
      allow="clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}

/** Pages can use these without importing them. */
export const pageComponents = {
  ...defaultComponents,
  ...homeComponents,
  ...partnershipComponents,
  ContactLink,
  FunderLogos,
  GuideContents,
  Card: PageCard,
  YouTube,
  img: PageImage,
  CardAction,
  Task,
  TaskGroup,
  Tasks,
  Tab: KeptTab,
  Tabs,
} satisfies MDXComponents;

declare global {
  type MDXProvidedComponents = typeof pageComponents;
}
