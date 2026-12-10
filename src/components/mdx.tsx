import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { Tab, Tabs, type TabProps } from 'fumadocs-ui/components/tabs';
import defaultComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { ComponentProps, ReactNode } from 'react';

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

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultComponents,
    img: PageImage,
    CardAction,
    Tab: KeptTab,
    Tabs,
    ...components,
  } satisfies MDXComponents;
}

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
