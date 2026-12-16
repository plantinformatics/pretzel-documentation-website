'use client';

// Adapted from React Bits Pro's navigation-16: Pages, Insert and Page settings share one panel, which changes shape between them.
// `floating` puts them in a pill in the middle, with the panel centred under it.
import { useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';
import { ChevronDown, Search } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import icon from '@/app/icon.svg';
import { type Block, blocks } from '@/builder/blocks';
import { EASE, focusRing, primary, Progress, quiet, row } from './blocks-parts';
import { PageList, pageTitle, sectionName, sectionOf } from './parts';
import { PageSettings } from './page-settings';
import { cx } from './styles';
import type { NavProps } from './types';

const menus = [
  { name: 'Pages', width: 640 },
  { name: 'Insert', width: 760 },
  { name: 'Page settings', width: 860 },
];

export function Nav({ floating, ...props }: NavProps & { floating: boolean }) {
  const { pages, folders, draft, changed, issues, canPublish, tools, choosePage, update, publish, insert, goToLine } = props;
  const reduce = useReducedMotion();
  const [menu, setMenu] = useState<{ index: number; x: number; from: number }>();
  const [height, setHeight] = useState(0);
  const [hovered, setHovered] = useState<Block>(blocks[0]);
  const header = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const open = menu?.index;

  useEffect(() => {
    if (open === undefined || !layer.current) return;
    const element = layer.current;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);

  useEffect(() => {
    if (open === undefined) return;
    const press = (event: PointerEvent) => !header.current?.contains(event.target as Node) && setMenu(undefined);
    const key = (event: KeyboardEvent) => event.key === 'Escape' && setMenu(undefined);
    document.addEventListener('pointerdown', press);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', press);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  function show(index: number, trigger: HTMLElement) {
    window.clearTimeout(timer.current);
    const bar = header.current!.getBoundingClientRect();
    const x = floating ? (bar.width - menus[index].width) / 2 : trigger.getBoundingClientRect().left - bar.left;
    setMenu((menu) => (menu?.index === index ? menu : { index, x, from: menu ? Math.sign(index - menu.index) : 0 }));
  }

  const then = (run: () => void) => () => {
    setMenu(undefined);
    run();
  };

  const featured = (meta: string, title: string, children: ReactNode) => (
    <div className="flex w-56 shrink-0 flex-col rounded-[14px] bg-neutral-100 p-4 dark:bg-neutral-800">
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{meta}</p>
      <p className="mt-1 text-[15px] leading-snug font-medium tracking-tight">{title}</p>
      {children}
    </div>
  );

  const contents = [
    <div key="pages" className="flex gap-2 p-2">
      <div className="min-w-0 flex-1">
        <PageList pages={pages} folders={folders} current={draft.path} choose={(path) => then(() => choosePage(path))()} />
      </div>
      {featured(
        'Open now',
        pageTitle(draft),
        <>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{sectionName(sectionOf(draft))}</p>
          {changed && (
            <button type="button" className={cx(quiet, 'mt-auto self-start underline underline-offset-4')} onClick={then(() => choosePage(draft.path))}>
              Discard changes
            </button>
          )}
        </>,
      )}
    </div>,
    <div key="insert" className="flex gap-2 p-2">
      <div className="grid flex-1 grid-cols-2 content-start">
        {blocks.map((block) => (
          <BlockRow key={block.name} block={block} onHover={() => setHovered(block)} onChoose={then(() => insert(block))} />
        ))}
      </div>
      {featured(
        'Insert',
        hovered.name,
        <>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{hovered.description}</p>
          <hovered.icon className="mt-auto size-12 text-neutral-300 dark:text-neutral-600" strokeWidth={1} aria-hidden />
        </>,
      )}
    </div>,
    <PageSettings key="settings" {...{ draft, folders, update }} />,
  ];

  const morph = reduce ? { duration: 0 } : { type: 'spring' as const, visualDuration: 0.36, bounce: 0 };

  return (
    <header
      ref={header}
      onPointerLeave={(event) => {
        // not while someone is using it. The search box has the focus as soon as it opens, so it only counts once it has text.
        const field = layer.current?.querySelector<HTMLInputElement>(':is(input, select, textarea):focus');
        if (event.pointerType !== 'mouse' || (field && (open !== 0 || field.value))) return;
        timer.current = window.setTimeout(() => setMenu(undefined), 160);
      }}
      onPointerEnter={() => window.clearTimeout(timer.current)}
      className={cx(
        'relative z-30 grid h-[72px] shrink-0 items-center gap-6 px-5',
        floating ? 'grid-cols-[1fr_auto_1fr]' : 'grid-cols-[auto_1fr_auto] border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950',
      )}
    >
      {blocks.map((block) => (
        <BlockShortcut key={block.name} block={block} onPress={then(() => insert(block))} />
      ))}
      <h1 className="flex min-w-0 items-center gap-2.5 text-[15px] font-medium tracking-tight text-neutral-950 dark:text-white">
        <Image src={icon} alt="" className="size-7 shrink-0" />
        <span className="truncate">Plantinformatics page builder</span>
      </h1>
      <div
        className={cx(
          'flex min-w-0 items-center gap-4',
          floating &&
            'gap-2 rounded-full border border-neutral-200/80 bg-white/80 p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-900/80',
        )}
      >
        <ul className="flex shrink-0 items-center gap-1">
          {menus.map(({ name }, index) => (
            <li key={name}>
              <button
                type="button"
                aria-expanded={open === index}
                onPointerEnter={(event) => event.pointerType === 'mouse' && show(index, event.currentTarget)}
                onClick={(event) => show(index, event.currentTarget)}
                className={cx(quiet, 'h-10 px-3.5', open === index && 'bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white')}
              >
                {name === 'Pages' && <Search className="me-1 size-4" strokeWidth={1.75} aria-hidden />}
                {name}
                <ChevronDown className={cx('size-4 transition-transform duration-200', open === index && 'rotate-180')} strokeWidth={1.75} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <span aria-hidden className="h-5 w-px shrink-0 bg-neutral-200 dark:bg-neutral-800" />
        <div role="group" aria-label="Format" className="flex shrink-0">
          {tools.map(({ name, icon: Icon, run }) => (
            <button key={name} type="button" title={name} aria-label={name} onClick={run} className={cx('grid size-10 cursor-pointer place-items-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white', focusRing)}>
              <Icon className="size-4" strokeWidth={1.75} aria-hidden />
            </button>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 justify-self-end">
        <Progress changed={changed} issues={issues} goToLine={goToLine} />
        <button type="button" disabled={!canPublish} onClick={publish} className={primary}>
          Publish
        </button>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: reduce ? 0 : 8, x: menu.x, width: menus[menu.index].width, height: height || 'auto' }}
            animate={{ opacity: 1, y: 0, x: menu.x, width: menus[menu.index].width, height: height ? height + 2 : 'auto' }}
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
            transition={{ ...morph, opacity: { duration: 0.18 } }}
            className="absolute top-full left-0 mt-2 overflow-hidden rounded-[20px] border border-neutral-200 bg-white text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.18)] dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:shadow-none"
          >
            <motion.div
              ref={layer}
              key={menu.index}
              initial={{ opacity: menu.from ? 0 : 1, x: reduce ? 0 : menu.from * 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
              style={{ width: menus[menu.index].width - 2 }}
            >
              {contents[menu.index]}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/** Opens a block with its keys, whether or not the menu is open. */
function BlockShortcut({ block, onPress }: { block: Block; onPress: () => void }) {
  // not over another window, which may have something typed in it
  useShortcut(block.shortcut, onPress, { description: `Insert: ${block.name}`, when: () => !document.querySelector('dialog[open]') });
  return null;
}

function BlockRow({ block, onHover, onChoose }: { block: Block; onHover: () => void; onChoose: () => void }) {
  const hint = useShortcutHint(block.shortcut);
  return (
    <button type="button" className={row} aria-keyshortcuts={hint.ariaKeyshortcuts} onPointerEnter={onHover} onFocus={onHover} onClick={onChoose}>
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900">
        <block.icon className="size-4" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="text-sm font-medium">{block.name}</span>
      <kbd aria-hidden className="ms-auto font-sans text-xs whitespace-nowrap text-neutral-500 dark:text-neutral-400">
        {hint.text}
      </kbd>
    </button>
  );
}
