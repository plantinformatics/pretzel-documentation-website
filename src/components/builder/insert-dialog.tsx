'use client';

import { Plus, Trash2 } from 'lucide-react';
import { type FormEvent, type ReactNode, useId, useState } from 'react';
import type { Block, Field, Values } from '@/builder/blocks';
import { folderName, folderOf } from '@/builder/page-file';
import type { PageInfo } from '@/builder/types';
import { cardIcons } from '../page-card';
import { button, Dialog, input, primaryButton } from './dialog';
import { MediaPicker } from './media-picker';

interface InsertDialogProps {
  block: Block;
  pages: PageInfo[];
  /** where the page will be, in `content/docs` */
  path: string;
  /** what's selected in the page */
  selection: string;
  onInsert: (text: string) => void;
  onClose: () => void;
}

/** Fill in a block's details, and add it to the page. */
export function InsertDialog({ block, pages, path, selection, onInsert, onClose }: InsertDialogProps) {
  const start = (fields: Field[]): Values =>
    Object.fromEntries(
      fields.map(({ name, initial = '', choices, fromSelection }) => [
        name,
        (fromSelection && selection) || initial || (choices ? Object.keys(choices)[0] : ''),
      ]),
    );

  const { fields, items } = block;
  const [values, setValues] = useState(() => start(fields));
  const [parts, setParts] = useState(() =>
    Array.from({ length: items?.start ?? 0 }, (_, id) => ({ id, values: start(items!.fields) })),
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    onInsert(block.write(values, parts.map((part) => part.values)));
  }

  function setPart(id: number, name: string, value: string) {
    setParts((parts) => parts.map((part) => (part.id === id ? { id, values: { ...part.values, [name]: value } } : part)));
  }

  return (
    <Dialog title={block.name} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <p className="text-sm text-fd-muted-foreground">{block.description}</p>

        <Fields fields={fields} values={values} pages={pages} path={path} onChange={(name, value) => setValues((values) => ({ ...values, [name]: value }))} />

        {parts.map(({ id, values }, index) => (
          <fieldset key={id} className="flex flex-col gap-4 rounded-lg border p-4">
            <legend className="px-1 text-sm font-semibold">
              {items!.name} {index + 1}
            </legend>
            <Fields fields={items!.fields} values={values} pages={pages} path={path} onChange={(name, value) => setPart(id, name, value)} />
            {parts.length > 1 && (
              <button type="button" className={`${button} self-start`} onClick={() => setParts(parts.filter((part) => part.id !== id))}>
                <Trash2 className="size-4" aria-hidden /> Remove {items!.name.toLowerCase()} {index + 1}
              </button>
            )}
          </fieldset>
        ))}
        {items && (
          <button
            type="button"
            className={`${button} self-start`}
            onClick={() => setParts([...parts, { id: Math.max(...parts.map(({ id }) => id)) + 1, values: start(items.fields) }])}
          >
            <Plus className="size-4" aria-hidden /> Add another {items.name.toLowerCase()}
          </button>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" className={button} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={primaryButton}>
            Insert
          </button>
        </div>
      </form>
    </Dialog>
  );
}

interface FieldsProps {
  fields: Field[];
  values: Values;
  pages: PageInfo[];
  path: string;
  onChange: (name: string, value: string) => void;
}

function Fields({ fields, values, pages, path, onChange }: FieldsProps) {
  return fields.map((field) => (
    <FieldRow
      key={field.name}
      field={field}
      value={values[field.name]}
      pages={pages}
      path={path}
      onChange={(value) => onChange(field.name, value)}
    />
  ));
}

interface FieldRowProps {
  field: Field;
  value: string;
  pages: PageInfo[];
  path: string;
  onChange: (value: string) => void;
}

function FieldRow({ field, value, pages, path, onChange }: FieldRowProps) {
  const id = useId();
  const { label, hint, type = 'text', choices, optional, pattern } = field;
  const common = {
    id,
    value,
    required: !optional,
    'aria-describedby': hint && `${id}-hint`,
    className: input,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };

  const controls: Record<typeof type, () => ReactNode> = {
    text: () => <input {...common} type="text" pattern={pattern} title={hint} />,
    number: () => <input {...common} type="number" min={1} max={50} />,
    lines: () => <textarea {...common} rows={3} />,
    choice: () => <select {...common}>{options(choices ?? {})}</select>,
    icon: () => (
      <select {...common}>
        <option value="">None</option>
        {options(Object.fromEntries(Object.keys(cardIcons).map((name) => [name, name[0].toUpperCase() + name.slice(1)])))}
      </select>
    ),
    page: () => (
      <>
        <input {...common} type="text" list={`${id}-pages`} placeholder="Start typing a page’s name" autoComplete="off" />
        <datalist id={`${id}-pages`}>
          {pages.map(({ title, url, path }) => (
            <option key={url} value={url}>
              {title} {folderOf(path) && `(${folderName(folderOf(path))})`}
            </option>
          ))}
        </datalist>
      </>
    ),
    image: () => <MediaPicker kind="image" path={path} value={value} onChange={onChange} />,
    file: () => <MediaPicker kind="file" path={path} value={value} onChange={onChange} />,
  };
  const grouped = type === 'image' || type === 'file';
  const name = (
    <>
      {label} {optional && <span className="font-normal text-fd-muted-foreground">(optional)</span>}
    </>
  );

  return (
    <div className="flex flex-col gap-1.5" role={grouped ? 'group' : undefined} aria-label={grouped ? label : undefined}>
      {grouped ? (
        <span className="text-sm font-medium">{name}</span>
      ) : (
        <label htmlFor={id} className="text-sm font-medium">
          {name}
        </label>
      )}
      {controls[type]()}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-fd-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

const options = (choices: Record<string, string>) =>
  Object.entries(choices).map(([value, text]) => (
    <option key={value} value={value}>
      {text}
    </option>
  ));
