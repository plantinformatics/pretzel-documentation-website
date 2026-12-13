/** PROTOTYPE, throwaway. Small pieces the variants share. */
import Image from 'next/image';
import type { Picture } from './content';

/** Underlined links, for text outside `.prose`. */
export const links = '[&_a]:font-medium [&_a]:underline [&_a]:decoration-fd-primary/50 [&_a]:underline-offset-4 hover:[&_a]:decoration-fd-primary';

export function Pic({ picture, className = '', sizes = '(min-width: 1024px) 50vw, 100vw', priority }: { picture: Picture; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <Image
      src={picture.src}
      alt={picture.alt}
      width={picture.width}
      height={picture.height}
      sizes={sizes}
      unoptimized={/\.(gif|svg)$/.test(picture.src)}
      preload={priority}
      className={className}
    />
  );
}

/** A DOI, shown as its address like on the page. */
export function Doi({ href }: { href: string }) {
  return (
    <a href={href} className="font-mono text-[0.85em] break-all">
      {href}
    </a>
  );
}
