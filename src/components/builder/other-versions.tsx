'use client';

import { History } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { extensionOf, type UploadKind } from '@/builder/upload';
import type { ListedFile } from '@/media/list-files';
import { formatTime, type ListedVersion } from '@/media/versions';
import { button, primaryButton } from './dialog';
import { ChangeProgress, LiveChange, useLiveChange } from './live-change';

interface OtherVersionsProps {
  kind: UploadKind;
  current: ListedFile;
  onRestored: () => void;
}

/** See the other versions of a file that's on the site, and put one back on every page that has it. */
export function OtherVersions(props: OtherVersionsProps) {
  const { kind, current } = props;
  return (
    <LiveChange label={`Other versions of this ${kind}`} icon={<History className="size-4" aria-hidden />} current={current} thing={kind} instead={`the ${kind} you put back`}>
      <VersionChooser {...props} />
    </LiveChange>
  );
}

function VersionChooser({ kind, current, onRestored }: OtherVersionsProps) {
  const id = useId();
  const [versions, setVersions] = useState<ListedVersion[] | 'failed'>();
  const [tries, setTries] = useState(0);
  const [chosenPath, setChosenPath] = useState<string>();
  const [message, setMessage] = useState('');
  const { saving, outdated, change, update } = useLiveChange(`The ${kind} was put back`, setMessage);

  // the address also changes when the file is replaced
  useEffect(() => {
    let old = false;
    fetchVersions(current.name).then((found) => {
      if (!old) setVersions(found);
    });
    return () => {
      old = true;
    };
  }, [current.name, current.url, tries]);

  if (versions === undefined) return <p role="status">Finding the other versions…</p>;
  if (versions === 'failed') {
    return (
      <>
        <p role="alert">The other versions couldn’t be loaded.</p>
        <button type="button" className={`${button} self-start`} onClick={() => setTries(tries + 1)}>
          Try again
        </button>
        {/* it may have been put back just before this */}
        <ChangeProgress message={message} outdated={outdated} disabled={saving} onUpdate={update} />
      </>
    );
  }

  const others = versions.filter((version) => !version.current);
  const inUse = versions.find((version) => version.current);
  const chosen = others.find(({ path }) => path === chosenPath);

  const putBack = async () => {
    if (saving) return;
    if (!chosen) return setMessage('Choose a version first.');
    setMessage('Putting it back…');
    if (!(await change('/api/builder/versions/', { name: current.name, path: chosen.path }))) return;

    setChosenPath(undefined);
    // straight away, as the list takes a moment to load again
    setVersions(versions.map((version) => ({ ...version, current: version === chosen })));
    onRestored();
  };

  return (
    <>
      {inUse && (
        <div className="flex flex-col gap-1">
          <p className="font-medium">Current version</p>
          <p>{describe(inUse)}</p>
          <Preview kind={kind} version={inUse} />
        </div>
      )}
      {others.length === 0 ? (
        <p>Its other versions are no longer in our file store.</p>
      ) : (
        <>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 font-medium">Choose a version to put back</legend>
            {others.map((version) => (
              <div key={version.path} className="flex flex-col gap-1">
                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="radio"
                    name={id}
                    checked={version === chosen}
                    onChange={() => {
                      setChosenPath(version.path);
                      setMessage('');
                    }}
                    className="mt-1"
                  />
                  {describe(version)}
                </label>
                <div className="ps-5">
                  <Preview kind={kind} version={version} />
                </div>
              </div>
            ))}
          </fieldset>
          <p className="text-fd-muted-foreground">
            Times are in Melbourne, and show when each version reached our file store. Files from our old site were all copied there together, so they’re
            older than their dates.
          </p>
          <p>The current version is kept, so you can put it back later.</p>
          {/* not `disabled`, which would make a keyboard user lose their place */}
          <button type="button" className={`${primaryButton} self-start aria-disabled:opacity-50`} aria-disabled={saving} onClick={putBack}>
            {saving ? 'Please wait…' : 'Put it back on the live site'}
          </button>
        </>
      )}
      <ChangeProgress message={message} outdated={outdated} disabled={saving} onUpdate={update} />
    </>
  );
}

/** A version, such as `Added 15 December 2026, 4:57 pm (PNG, 480 × 160)`. */
function describe({ added, path, width, height }: ListedVersion) {
  const size = width && height ? `, ${width} × ${height}` : '';
  return `Added ${formatTime(added)} (${extensionOf(path).toUpperCase()}${size})`;
}

/** A link to a version, with a picture if it's an image. */
function Preview({ kind, version }: { kind: UploadKind; version: ListedVersion }) {
  // with the size, as two may have been added in the same minute
  const label = `${describe(version)}. Open this ${kind} in a new tab`;
  return (
    <a href={version.url} target="_blank" rel="noreferrer" aria-label={kind === 'file' ? label : undefined} className="self-start underline">
      {kind === 'image' ? (
        // eslint-disable-next-line @next/next/no-img-element -- only shown while choosing
        <img src={version.url} alt={label} loading="lazy" className="max-h-28 rounded-lg border object-contain" />
      ) : (
        'Open'
      )}
    </a>
  );
}

async function fetchVersions(name: string): Promise<ListedVersion[] | 'failed'> {
  try {
    const response = await fetch(`/api/builder/versions/?${new URLSearchParams({ name })}`);
    return response.ok ? await response.json() : 'failed';
  } catch {
    return 'failed';
  }
}
