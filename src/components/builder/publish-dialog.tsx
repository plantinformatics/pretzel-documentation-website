'use client';

import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { type Draft, githubUrl, joinPage } from '@/builder/page-file';
import { button, Dialog, input, primaryButton } from './dialog';

/** How to put the page on the site, through GitHub. */
export function PublishDialog({ draft, branch, onClose }: { draft: Draft; branch: string; onClose: () => void }) {
  const [copied, setCopied] = useState<'yes' | 'failed'>();
  const text = joinPage(draft);
  const isNew = !draft.path;

  return (
    <Dialog title="Publish this page" onClose={onClose}>
      <ol className="ms-5 flex list-decimal flex-col gap-5 text-sm marker:font-semibold">
        <li className="ps-1">
          <p className="mb-2">Copy the page.</p>
          <button
            type="button"
            className={primaryButton}
            onClick={() =>
              navigator.clipboard.writeText(text).then(
                () => setCopied('yes'),
                () => setCopied('failed'),
              )
            }
          >
            {copied === 'yes' ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied === 'yes' ? 'Copied' : 'Copy page'}
          </button>
          <span role="status" className="sr-only">
            {copied === 'yes' && 'Copied'}
          </span>
          {copied === 'failed' && (
            <label className="mt-3 block">
              Your browser didn’t allow that. Select all of this and copy it:
              <textarea readOnly value={text} rows={5} className={`${input} mt-1 font-mono`} onFocus={(event) => event.target.select()} />
            </label>
          )}
        </li>
        <li className="ps-1">
          <p className="mb-2">
            {isNew
              ? 'Open GitHub, and paste the page into the empty box. Sign in if it asks.'
              : 'Open GitHub, select everything in the editor, and paste the page over it. Sign in if it asks.'}
          </p>
          <a href={githubUrl(draft, branch)} target="_blank" rel="noreferrer" className={button}>
            Open GitHub <ExternalLink className="size-4" aria-hidden />
          </a>
        </li>
        {!isNew && (
          <li className="ps-1">
            Choose <b>Preview</b> on GitHub and check that it only shows your changes. If it removes someone else’s, the
            page changed while you were writing, so reopen it here and make your changes again.
          </li>
        )}
        <li className="ps-1">
          Choose <b>Commit changes</b>, and follow the prompts to open a pull request. Someone will check it before it goes
          on the site.
        </li>
        {isNew && (
          <li className="ps-1">
            To choose where the page goes in the menu, add <code>{draft.fileName}</code> to <code>meta.json</code> in the same
            folder. You can ask for this in your pull request.
          </li>
        )}
      </ol>
    </Dialog>
  );
}
