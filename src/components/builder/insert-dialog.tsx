'use client';

import { Plus, Trash2 } from 'lucide-react';
import { type FormEvent, type ReactNode, useId, useState } from 'react';
import type { Block, Field, Values } from '@/builder/blocks';
import type { PageInfo } from '@/builder/types';
import { IconChooser, PageInput, Segments } from './controls';
import { button, Dialog, hintText, iconButton, input, primaryButton } from './dialog';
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

  const form = useId();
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
    <Dialog
      title={block.name}
      description={block.description}
      icon={block.icon}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={button} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={form} className={primaryButton}>
            Insert
          </button>
        </>
      }
    >
      <form id={form} onSubmit={submit} className="flex flex-col gap-5">
        <Fields fields={fields} values={values} pages={pages} path={path} onChange={(name, value) => setValues((values) => ({ ...values, [name]: value }))} />
        {fields.length === 0 && !items && <p className="text-sm">There’s nothing to fill in. Choose Insert to add it to your page.</p>}

        {parts.map(({ id, values }, index) => (
          <section key={id} aria-label={`${items!.name} ${index + 1}`} className="flex flex-col gap-4 rounded-[14px] border border-neutral-200 p-4 dark:border-neutral-700">
            <div className="flex h-5 items-center justify-between">
              <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                {items!.name} {index + 1}
              </h3>
              {parts.length > 1 && (
                <button
                  type="button"
                  title="Remove"
                  aria-label={`Remove ${items!.name.toLowerCase()} ${index + 1}`}
                  className={`${iconButton} -me-2`}
                  onClick={() => setParts(parts.filter((part) => part.id !== id))}
                >
                  <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
                </button>
              )}
            </div>
            <Fields fields={items!.fields} values={values} pages={pages} path={path} onChange={(name, value) => setPart(id, name, value)} />
          </section>
        ))}
        {items && (
          <button
            type="button"
            className={`${button} self-start`}
            onClick={() => setParts([...parts, { id: Math.max(...parts.map(({ id }) => id)) + 1, values: start(items.fields) }])}
          >
            <Plus className="size-4" strokeWidth={1.75} aria-hidden /> Add another {items.name.toLowerCase()}
          </button>
        )}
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
    lines: () => <textarea {...common} rows={3} className={`${input} field-sizing-content max-h-60 min-h-20 resize-none`} />,
    choice: () => <Segments label={label} choices={choices ?? {}} value={value} onChange={onChange} />,
    icon: () => <IconChooser label={label} value={value} onChange={onChange} />,
    page: () => <PageInput id={id} describedBy={common['aria-describedby']} pages={pages} value={value} required={!optional} onChange={onChange} />,
    image: () => <MediaPicker kind="image" path={path} value={value} onChange={onChange} />,
    file: () => <MediaPicker kind="file" path={path} value={value} onChange={onChange} />,
  };
  const media = type === 'image' || type === 'file';
  const grouped = media || type === 'choice' || type === 'icon';
  const name = (
    <>
      {label} {optional && <span className="font-normal text-neutral-500 dark:text-neutral-400">(optional)</span>}
    </>
  );

  return (
    <div className="flex flex-col gap-1.5" role={media ? 'group' : undefined} aria-label={media ? label : undefined}>
      {grouped ? (
        <span className="text-sm font-medium">{name}</span>
      ) : (
        <label htmlFor={id} className="text-sm font-medium">
          {name}
        </label>
      )}
      {controls[type]()}
      {hint && (
        <p id={`${id}-hint`} className={hintText}>
          {hint}
        </p>
      )}
    </div>
  );
}
