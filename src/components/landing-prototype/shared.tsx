import Link from 'fumadocs-core/link';
import { FullSearchTrigger, SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import Image from 'next/image';
import icon from '@/app/icon.svg';

// not names, because this is a prototype that readers never see
export const media = 'https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/';
export const gutter = 'mx-auto w-full max-w-7xl px-5 md:px-8';

export function Header() {
  return (
    <header className="border-b">
      <div className={`${gutter} flex h-14 items-center gap-3`}>
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <Image src={icon} alt="" width={26} height={26} unoptimized />
          <span>
            Plantinformatics<span className="max-sm:hidden"> Documentation</span>
          </span>
        </Link>
        <FullSearchTrigger className="ms-auto w-56 max-md:hidden" />
        <SearchTrigger className="ms-auto md:hidden" />
        <ThemeSwitch />
      </div>
    </header>
  );
}

const footerLinks = [
  ['Workshops', '/Workshops/workshops/'],
  ['Email us', 'mailto:gabriel.keeble-gagnere@agriculture.vic.gov.au'],
  ['GitHub', 'https://github.com/plantinformatics'],
];

export function Footer() {
  return (
    <footer className="border-t text-sm text-fd-muted-foreground">
      <div className={`${gutter} grid gap-8 py-10 md:grid-cols-[1fr_auto] md:items-center`}>
        <div>
          <p className="max-w-[62ch]">
            Funded by the{' '}
            <a className="underline underline-offset-4" href="https://agriculture.vic.gov.au/crops-and-horticulture/the-australian-grains-genebank">
              Australian Grains Genebank
            </a>{' '}
            Strategic Partnership, a $30M joint investment by the Victorian State Government and
            the Grains Research and Development Corporation (GRDC).
          </p>
          <nav className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-medium text-fd-foreground">
            {footerLinks.map(([name, href]) => (
              <Link key={name} href={href} className="underline-offset-4 hover:underline">
                {name}
              </Link>
            ))}
          </nav>
        </div>
        <Image
          src={`${media}images/home/agriculture-victoria-and-grdc-logos.svg`}
          alt="Logos of Agriculture Victoria and the Grains Research and Development Corporation"
          width={638}
          height={93}
          unoptimized
          className="w-72"
        />
      </div>
    </footer>
  );
}
