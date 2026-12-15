'use client';

import Link from 'fumadocs-core/link';
import { type ReactNode, useEffect, useEffectEvent, useState } from 'react';
import { input, primaryButton } from './dialog';

const inLink = '#password=';

interface DoorProps {
  open: boolean;
  /** whether the site has a password yet */
  isSetUp: boolean;
  children: ReactNode;
}

/**
 * Asks for the password before showing the page builder. A link can have it at the end, as
 * `/builder/#password=...`. Browsers don't send that part of an address to any server.
 */
export function Door({ open, isSetUp, children }: DoorProps) {
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');

  async function enter(password: string) {
    setChecking(true);
    setMessage('');
    try {
      const { ok, status } = await fetch('/api/builder/open/', { method: 'POST', body: JSON.stringify({ password }) });
      // not router.refresh(), which would put the password back in the address
      if (ok) return window.location.reload();
      if (status !== 401) throw new Error(String(status));
      setMessage('That password isn’t right.');
    } catch {
      setMessage('The password couldn’t be checked. Check your internet connection and try again.');
    }
    setChecking(false);
  }

  const openFromLink = useEffectEvent(() => {
    const { hash, pathname, search } = window.location;
    if (!hash.startsWith(inLink)) return;
    // out of sight, and out of the browser's history
    window.history.replaceState(window.history.state, '', pathname + search);
    if (!open && isSetUp) enter(decode(hash.slice(inLink.length)));
  });

  useEffect(() => {
    const read = () => openFromLink();
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  if (open) return children;

  return (
    <main className="m-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Page builder</h1>
      {isSetUp ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            enter(password);
          }}
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            <input
              type="password"
              value={password}
              required
              autoComplete="current-password"
              className={`${input} font-normal`}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <p role="alert" className="text-sm empty:hidden">
            {message}
          </p>
          <button type="submit" className={primaryButton} disabled={checking}>
            {checking ? 'Opening…' : 'Open'}
          </button>
          <p className="text-sm text-fd-muted-foreground">Ask the docs team if you don’t have the password.</p>
        </form>
      ) : (
        <p className="text-sm">It isn’t set up on this site yet. Ask a developer to set UPLOAD_PASSWORD.</p>
      )}
      <Link href="/" className="text-sm underline underline-offset-4">
        Back to the documentation
      </Link>
    </main>
  );
}

function decode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text; // a password with a % that wasn't written as %25
  }
}
