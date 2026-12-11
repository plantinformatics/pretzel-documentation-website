'use client';

import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';

const answers = [
  { helpful: 'yes', label: 'Yes', Icon: ThumbsUp },
  { helpful: 'no', label: 'No', Icon: ThumbsDown },
] as const;

/** Asks whether a page helped. The answers are in Vercel Web Analytics. */
export function PageFeedback({ page }: { page: string }) {
  const [answered, setAnswered] = useState(false);

  return (
    <div
      role="status"
      className="mt-8 flex min-h-16 flex-wrap items-center gap-3 border-t pt-4 text-sm text-fd-muted-foreground"
    >
      {answered ? (
        'Thanks for your feedback!'
      ) : (
        <>
          Was this page helpful?
          {answers.map(({ helpful, label, Icon }) => (
            <button
              key={helpful}
              type="button"
              aria-label={`${label}, this page was${helpful === 'no' ? "n't" : ''} helpful`}
              onClick={() => {
                trackEvent('Page feedback', { helpful, page });
                setAnswered(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-medium transition-colors hover:bg-fd-muted hover:text-fd-foreground"
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
