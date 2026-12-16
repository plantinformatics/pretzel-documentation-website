'use client';

// PROTOTYPE. Every setting that can go at the top of a page, between the --- lines.
import { changeSetting, hasOwnLayout, readSetting, type SettingName } from '@/builder/page-file';
import { LinkPreviews } from './link-previews';
import { PlaceFields, TitleField } from './parts';
import * as s from './styles';
import type { NavProps } from './types';

const { cx } = s;
const hint = 'text-[13px]/[18px] font-normal text-neutral-500 dark:text-neutral-400';

const switches: { name: SettingName; label: string; hint: string }[] = [
  {
    name: 'hideTitle',
    label: 'Hide the title',
    hint: 'For a page that starts with its own heading. The title still names it in the menu. This also hides “Was this page helpful?”.',
  },
  { name: 'full', label: 'Use the full width', hint: 'Makes room for wide tables and cards by hiding “On this page”, the list of headings on the right.' },
];

export function PageSettings({ draft, folders, update }: Pick<NavProps, 'draft' | 'folders' | 'update'>) {
  const change = (name: SettingName, value: string | boolean) => update({ settings: changeSetting(draft.settings, name, value) });

  return (
    <div className="flex gap-2 p-2">
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-2.5">
        <TitleField draft={draft} update={update} />

        <label className="flex flex-col gap-1.5 text-[13px]/[18px] font-medium">
          Description
          <span className={s.inputBox}>
            <textarea
              rows={2}
              value={readSetting(draft.settings, 'description')}
              placeholder="What this page helps people do"
              className={cx(s.inputControl, 'resize-none py-2 leading-5')}
              // it has to stay on one line in the file
              onChange={(event) => change('description', event.target.value.replace(/\s*\n\s*/g, ' '))}
            />
          </span>
          <span className={hint}>{hasOwnLayout(draft) || readSetting(draft.settings, 'hideTitle') === 'true' ? 'Shown' : 'Shown under the title, and'} in Google results and link previews, such as in Teams.</span>
        </label>

        {hasOwnLayout(draft) ? (
          <p className={hint}>This page has its own layout, so it has no title or width settings.</p>
        ) : (
          switches.map(({ name, label, hint: text }) => (
            <label key={name} className="flex cursor-pointer items-start justify-between gap-6 text-[13px]/[18px] font-medium">
              <span className="flex flex-col gap-0.5">
                {label}
                <span className={hint}>{text}</span>
              </span>
              <input type="checkbox" role="switch" checked={readSetting(draft.settings, name) === 'true'} onChange={(event) => change(name, event.target.checked)} className="peer sr-only" />
              <span
                aria-hidden
                className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-neutral-300 transition-colors peer-checked:bg-neutral-950 peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-950 peer-focus-visible:ring-offset-2 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4 dark:bg-neutral-700 dark:peer-checked:bg-white dark:peer-checked:after:bg-neutral-950"
              />
            </label>
          ))
        )}

        <div className="flex flex-col gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
          <PlaceFields draft={draft} folders={folders} update={update} />
        </div>
      </div>
      <div className="w-[400px] shrink-0 rounded-[14px] bg-neutral-100 p-4 dark:bg-neutral-800">
        <LinkPreviews draft={draft} />
      </div>
    </div>
  );
}
