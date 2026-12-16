'use client';

import { Lightbox } from 'fumadocs-ui/components/image-zoom';
import { Component, type ComponentProps, type MouseEvent, type ReactNode, useEffect, useState } from 'react';
import * as runtime from 'react/jsx-runtime';
import { type Draft, hasOwnLayout, readSetting } from '@/builder/page-file';
import type { Preview } from '@/builder/types';
import { pageComponents } from '../mdx';
import { useVisits } from './visits';

const components = {
  ...pageComponents,
  // links to files, such as Search-tab.mdx, only work on the site
  a: (props: ComponentProps<'a'>) => <a {...props} />,
};

/** Draw a page, shortly after it stops changing or someone comes back to it. Keeps the last version that worked. */
export function usePreview(title: string, body: string) {
  const [preview, setPreview] = useState<Preview>();
  const [content, setContent] = useState<ReactNode>();
  const visits = useVisits();

  useEffect(() => {
    const request = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/builder/preview/', {
          method: 'POST',
          body: JSON.stringify({ title, body }),
          signal: request.signal,
        });
        if (!response.ok) throw new Error(String(response.status));

        const preview: Preview = await response.json();
        setPreview(preview);
        if (preview.code) setContent(draw(preview.code));
      } catch {
        if (request.signal.aborted) return;
        setPreview({ problems: [{ message: 'The preview isn’t working. Check your internet connection.' }] });
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [title, body, visits]);

  return { preview, content };
}

/** The server has checked that the page has no code of its own in it. */
function draw(code: string): ReactNode {
  const page = new Function(code)(runtime);
  // calling it, rather than rendering it, keeps open tabs open as the page changes
  return page.default({ components });
}

interface Layout {
  hideTitle: boolean;
  /** shown under the title */
  description: string;
  /** as wide as the page is on the site, so that cards fit beside each other */
  width: string;
}

export function findLayout({ path, settings }: Draft): Layout {
  const full = readSetting(settings, 'full') === 'true';
  return {
    hideTitle: hasOwnLayout({ path }) || readSetting(settings, 'hideTitle') === 'true',
    description: hasOwnLayout({ path }) ? '' : readSetting(settings, 'description'),
    width: path === 'index.mdx' ? 'max-w-7xl' : full ? 'max-w-[1168px]' : 'max-w-[900px]',
  };
}

export function PreviewPane({ title, layout: { hideTitle, description, width }, content }: { title: string; layout: Layout; content: ReactNode }) {
  return (
    <article className={`mx-auto flex w-full ${width} flex-col gap-4 p-6 md:p-8`} onClickCapture={openElsewhere}>
      {!hideTitle && (
        <h1 className="text-[1.75em] font-semibold">
          {title || <span className="text-fd-muted-foreground">Untitled page</span>}
        </h1>
      )}
      {!hideTitle && description && <p className="mb-8 text-lg text-fd-muted-foreground">{description}</p>}
      <div className="prose max-w-none flex-1">
        <Lightbox>
          <Catch>{content}</Catch>
        </Lightbox>
      </div>
    </article>
  );
}

/** Links open in a new tab, so people don't leave the page they're writing. */
function openElsewhere(event: MouseEvent) {
  const link = (event.target as Element).closest('a');
  const href = link?.getAttribute('href');
  if (!href || href.startsWith('#')) return;

  event.preventDefault();
  event.stopPropagation();
  if (/^(https?:|\/)/.test(href)) window.open(href, '_blank', 'noopener');
}

/** Shows a message if a block can't be drawn, until the page changes. */
class Catch extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: { children: ReactNode }) {
    if (this.state.failed && previous.children !== this.props.children) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <p role="alert">One of the blocks can’t be shown. Check the last block you changed, or undo the change.</p>;
  }
}
