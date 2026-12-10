import { CakeSlice, ChartScatter, Dna, Link2, type LucideIcon } from 'lucide-react';

export interface Product {
  name: string;
  /** shown under the name in the dropdown */
  description: string;
  /** its home page in the documentation */
  home: string;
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
    name: 'Lamington',
    description: 'Create core diversity sets',
    home: '/lamington/setup/',
    icon: CakeSlice,
    color: { light: 'hsl(338, 75%, 38%)', dark: 'hsl(338, 85%, 72%)' },
    repo: 'https://github.com/plantinformatics/lamington',
    folder: 'lamington',
  },
  {
    name: 'Genolink',
    description: 'Link passport and genotype data',
    home: '/Genolink/',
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
    icon: Dna,
    color: { light: 'hsl(17, 100%, 36%)', dark: 'hsl(20, 100%, 63%)' },
    app: 'https://agg.plantinformatics.io/',
    repo: 'https://github.com/plantinformatics/pretzel',
  },
  {
    name: 'Fairybread',
    description: 'Explore diversity in crop collections',
    home: '/Fairybread/',
    icon: ChartScatter,
    color: { light: 'hsl(265, 60%, 45%)', dark: 'hsl(265, 85%, 78%)' },
    app: 'https://fairybread.plantinformatics.io/',
    repo: 'https://github.com/plantinformatics/fairybread',
    folder: 'Fairybread',
  },
];
