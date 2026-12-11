import { ChartScatter, Dna, Link2, type LucideIcon } from 'lucide-react';

export interface Product {
  name: string;
  /** shown under the name in the dropdown */
  description: string;
  /** its home page in the documentation */
  home: string;
  /** what it helps people find out, on the Plantinformatics page */
  question: string;
  /** its picture on the Plantinformatics page */
  screenshot: { src: string; alt: string; width: number; height: number };
  /** any icon from https://lucide.dev/icons */
  icon: LucideIcon;
  /** for the icon, and for links and highlights on the product's pages */
  color: { light: string; dark: string };
  /** where people use it. Leave out if they have to run it themselves. */
  app?: string;
  /** its code on GitHub */
  repo: string;
  /** where its pages are in `content/docs`. The main product has the pages that aren't in another's folder. */
  folder?: string;
}

export interface ComingSoonProduct {
  name: string;
  comingSoon: true;
}

/** The products in the sidebar's dropdown, in order. */
export const products: (Product | ComingSoonProduct)[] = [
  {
    name: 'Genolink',
    description: 'Link passport and genotype data',
    home: '/Genolink/',
    question: 'Which accessions match what I need, and what are their genotypes?',
    screenshot: {
      src: 'https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/passport-filters-wheat-crop.png',
      alt: 'Genolink showing a list of wheat accessions',
      width: 1912,
      height: 943,
    },
    icon: Link2,
    color: { light: 'hsl(190, 90%, 26%)', dark: 'hsl(180, 60%, 58%)' },
    app: 'https://genolink.plantinformatics.io/',
    repo: 'https://github.com/plantinformatics/genolink',
    folder: 'Genolink',
  },
  {
    name: 'Pretzel',
    description: 'Explore and connect genomics data',
    home: '/Pretzel/',
    question: 'How do genomes, genetic maps, QTLs and genotypes line up?',
    screenshot: {
      src: 'https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/yr34-yr48-haplotype-matches-chr5a.png',
      alt: 'Pretzel showing chromosome 5A alignments beside a colour-coded genotype table',
      width: 1437,
      height: 923,
    },
    icon: Dna,
    color: { light: 'hsl(17, 100%, 36%)', dark: 'hsl(20, 100%, 63%)' },
    app: 'https://agg.plantinformatics.io/',
    repo: 'https://github.com/plantinformatics/pretzel',
  },
  {
    name: 'Fairybread',
    description: 'Explore diversity in crop collections',
    home: '/Fairybread/',
    question: 'How do the genotypes in a crop collection relate to each other?',
    screenshot: {
      src: 'https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/fairybread/user-guide/wheat-plot-and-table.png',
      alt: 'Fairybread showing a plot of wheat coloured by region, above a table of passport data',
      width: 2880,
      height: 1800,
    },
    icon: ChartScatter,
    color: { light: 'hsl(265, 60%, 45%)', dark: 'hsl(265, 85%, 78%)' },
    app: 'https://fairybread.plantinformatics.io/',
    repo: 'https://github.com/plantinformatics/fairybread',
    folder: 'Fairybread',
  },
];
