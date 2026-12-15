/** Content that appears in several places, so it only needs changing here. */
import Link from 'fumadocs-core/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { contactEmail } from '@/lib/site';

/** A link to email us. */
export function ContactLink({ children = 'Email us' }: { children?: ReactNode }) {
  return <Link href={`mailto:${contactEmail}`}>{children}</Link>;
}

/** The logos of the organisations that fund our products. */
export function FunderLogos() {
  return (
    <Image
      // not a name, because the page builder draws this in the browser, where names can't be looked up
      src="https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/home/agriculture-victoria-and-grdc-logos.svg"
      alt="Logos of Agriculture Victoria and the Grains Research and Development Corporation"
      width={638}
      height={93}
      unoptimized
      className="w-72 shrink-0"
    />
  );
}
