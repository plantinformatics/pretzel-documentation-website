import { CakeSlice, Dna, Link2, type LucideIcon } from 'lucide-react';

export interface Product {
  name: string;
  /** shown under the name in the dropdown */
  description: string;
  /** any icon from https://lucide.dev/icons */
  icon: LucideIcon;
  /** for the icon, and for links and highlights on the product's pages */
  color: { light: string; dark: string };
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
    icon: CakeSlice,
    color: { light: 'hsl(338, 75%, 38%)', dark: 'hsl(338, 85%, 72%)' },
    folder: 'lamington',
  },
  {
    name: 'Genolink',
    description: 'Link passport and genotype data',
    icon: Link2,
    color: { light: 'hsl(190, 90%, 26%)', dark: 'hsl(180, 60%, 58%)' },
    folder: 'Genolink',
  },
  {
    name: 'Pretzel',
    description: 'Explore and connect genomics data',
    icon: Dna,
    color: { light: 'hsl(17, 100%, 36%)', dark: 'hsl(20, 100%, 63%)' },
  },
  // once it has docs, replace `comingSoon` with the same details as the others
  { name: 'Fairybread', comingSoon: true },
];
