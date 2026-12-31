/** Design C's product sections, under four different graphics. For plantinformatics.io, so there's no search. */
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import Image from 'next/image';
import type { ReactNode } from 'react';
import icon from '@/app/icon.svg';
import InterferenceRibbons from '@/components/react-bits/interference-ribbons';
import { FieldArt } from './field-art';
import { GrainHero } from './grain-hero';
import { RiparianArt } from './riparian-art';
import { Footer, gutter } from './shared';
import { ProductNav, ProductSections } from './variant-c';

export const heroTitle = 'From a whole genebank to the plants you need';
export const heroText = 'Three tools for finding useful diversity in crops. Use one, or follow them in order.';

function HomePage({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b">
        <div className={`${gutter} flex h-14 items-center justify-between`}>
          <span className="flex items-center gap-2.5 font-semibold">
            <Image src={icon} alt="" width={26} height={26} unoptimized />
            Plantinformatics
          </span>
          <ThemeSwitch />
        </div>
      </header>
      <main>
        {children}
        <ProductSections />
      </main>
      <Footer />
    </>
  );
}

const heading = 'text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-5xl lg:text-6xl';

/** An ear of wheat made of dots, which become what each product shows. */
export function VariantD() {
  return (
    <HomePage>
      <GrainHero title={heroTitle} text={heroText} />
    </HomePage>
  );
}

/** A photo of wheat that turns into genotypes. */
export function VariantE() {
  return (
    <HomePage>
      <section className="relative isolate overflow-hidden bg-[#a3c6de] text-[#0d2413]">
        <FieldArt className="absolute inset-0 -z-10 size-full" />
        <div className={`${gutter} h-[560px] pt-12 md:h-[680px] md:pt-16`}>
          <h1 className={`max-w-[19ch] ${heading}`}>{heroTitle}</h1>
          <p className="mt-5 max-w-[42ch] text-lg">{heroText}</p>
        </div>
      </section>
      <ProductNav />
    </HomePage>
  );
}

/** Wheat's seven chromosomes, matched between five genomes. */
export function VariantF() {
  return (
    <HomePage>
      <section className="overflow-hidden">
        <div className={`${gutter} flex flex-wrap items-end justify-between gap-x-12 gap-y-5 pt-12 pb-10`}>
          <h1 className={`max-w-[19ch] ${heading}`}>{heroTitle}</h1>
          <p className="max-w-[36ch] text-lg text-fd-muted-foreground">{heroText}</p>
        </div>
        <RiparianArt className="block h-80 w-full md:h-[440px]" />
        <ProductNav />
      </section>
    </HomePage>
  );
}

/** Two strands that weave together, from React Bits Pro. They follow the pointer. */
export function VariantG() {
  return (
    <HomePage>
      <section className="dark bg-[#07120d] text-white">
        <div className={`${gutter} relative z-1 flex flex-wrap items-end justify-between gap-x-12 gap-y-5 pt-12 md:pt-16`}>
          <h1 className={`max-w-[19ch] ${heading}`}>{heroTitle}</h1>
          <p className="max-w-[36ch] text-lg text-neutral-200">{heroText}</p>
        </div>
        <div className="h-80 [mask-image:linear-gradient(transparent,#000_18%,#000_78%,transparent)] md:h-[460px]">
          <InterferenceRibbons
            backgroundColor="#07120d"
            colors={['#1fa88f', '#f2c14e']}
            angle={8}
            wires={90}
            twist={2.2}
            amplitude={0.4}
            ribbonWidth={0.5}
            glow={0.3}
            speed={0.4}
            clickPulse={false}
          />
        </div>
        <ProductNav />
      </section>
    </HomePage>
  );
}
