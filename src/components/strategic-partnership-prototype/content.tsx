/**
 * PROTOTYPE, throwaway. The text of `content/docs/strategic-partnership.mdx`, word for word, split up so
 * each variant can lay it out differently. The chosen layout will read the page itself, so the builder still edits it.
 */
import Link from 'fumadocs-core/link';
import type { ReactNode } from 'react';

const blob = 'https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images';

export interface Picture {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const title = 'Australian Grains Genebank Strategic Partnership';

export const banner: Picture = {
  src: `${blob}/strategic-partnership/home/wheat-field.png`,
  alt: 'A field of green wheat',
  width: 1277,
  height: 392,
};

export const logos: Picture = {
  src: `${blob}/home/agriculture-victoria-and-grdc-logos.svg`,
  alt: 'Logos of Agriculture Victoria, the Australian Grains Genebank and the Grains Research and Development Corporation',
  width: 638,
  height: 93,
};

export const goals: Picture = {
  src: `${blob}/strategic-partnership/home/partnership-goals.png`,
  alt: "The Partnership's five goals: genetically characterise plant genetic resources; digital and genomic innovation; international genebank community engagement; Communities of Practice; and investment in infrastructure and intellectual capacity",
  width: 1086,
  height: 339,
};

export const lead =
  'The Australian Grains Genebank (AGG) Strategic Partnership is a $30M joint investment between the Victorian State Government and the Grains Research and Development Corporation (GRDC) that aims to unlock the genetic potential of plant genetic resources for the benefit of Australian grain growers.';

export const intro = [
  'The AGG has the mandate to acquire, conserve, maintain and distribute genetic resources to plant breeders and researchers to underpin the development of more resilient and productive grain crop varieties for the benefit of the Australian grains industry.',
  'The AGG’s ultimate goal is to unlock the genetic potential of plant genetic resources for cereal, oilseed and pulse crops to underpin the development of high yielding, climate resilient crops that will benefit Australian grain growers.',
  'This page will be regularly updated with outputs from the Partnership, including information about datasets, digital tools, Community of Practice meetings and training sessions.',
];

/* Genotype data */

const dataverse = 'https://dataverse.harvard.edu/dataverse/australiangrainsgenebank-genotypedata';

export const genotypeIntro: ReactNode[] = [
  'A core aim of the Partnership is the genetic characterisation of the AGG collection. The crops being targeted for genotyping by the Partnership are: bread wheat, durum wheat, barley, chickpea, lentil, field pea, lupin, faba bean, oats, canola, mung bean, brassica, sorghum.',
  <>
    Genotype datasets are made available on Harvard Dataverse under a CC BY 4.0 license: <a href={dataverse}>{dataverse}</a>
  </>,
];

export const total = { label: 'Total genotypes released to date', value: '90,411' };

export const passportLink = {
  text: 'How to access passport information for genotyped accessions.',
  href: '/Genolink/user-guide/search-accessions/#filtering-for-genotyped-accessions',
};

export interface Release {
  /** as written, such as "22nd August 2024" */
  date: string;
  /** for sorting */
  iso: string;
  text: string;
  doi?: string;
  /** the genotypes it brought the crop to, for charts */
  count?: number;
  parts?: { text: string; doi: string }[];
}

export interface Crop {
  name: string;
  array: string;
  releases: Release[];
}

const doi = (id: string) => `https://doi.org/10.7910/DVN/${id}`;

export const crops: Crop[] = [
  {
    name: 'Wheat',
    array: 'The AGG wheat collection is being genotyped with the Illumina Infinium™ Wheat Barley 40K SNP array.',
    releases: [
      { date: '22nd August 2024', iso: '2024-08-22', text: 'First batch of 12,606 AGG wheat PGR genotypes released', doi: doi('CRSI0B'), count: 12606 },
      {
        date: '19th June 2026',
        iso: '2026-06-19',
        text: 'Second release of AGG wheat PGR genotypes, including the full set of 32,656 genotyped accessions (note all accessions from the first release are included in this release)',
        doi: doi('MOBTA8'),
        count: 32656,
      },
      {
        date: '18th September 2026',
        iso: '2026-09-18',
        text: 'CAIGE bread wheat data released',
        parts: [
          { text: 'Two years of data for CAIGE accessions genotyped with the Illumina Infinium™ Wheat Barley 40K v1.1 SNP array, provided by InterGrain Pty Ltd', doi: doi('SYYSDN') },
          { text: 'Two years of data for CAIGE accessions genotyped by the AGG Strategic Partnership with the Illumina Infinium™ Wheat Barley 40K v1.2 SNP array', doi: doi('7HVYFQ') },
          { text: 'CAIGE bread wheat disease core samples genotyped by the AGG Strategic Partnership with the Illumina Infinium™ Wheat Barley 40K v1.2 SNP array', doi: doi('BI1HIU') },
        ],
      },
    ],
  },
  {
    name: 'Barley',
    array: 'The AGG barley collection is being genotyped with the Illumina Infinium™ Wheat Barley 40K SNP array.',
    releases: [
      { date: '14th August 2024', iso: '2024-08-14', text: 'First batch of 13,989 AGG barley PGR genotypes released', doi: doi('H6SNVM'), count: 13989 },
      {
        date: '30th April 2026',
        iso: '2026-04-30',
        text: 'Second release of AGG barley PGR genotypes, including the full set of 27,242 genotyped accessions (note all accessions from the first release are included in this release)',
        doi: doi('LXU0WD'),
        count: 27242,
      },
      {
        date: '25th September 2026',
        iso: '2026-09-25',
        text: 'CAIGE barley data released',
        parts: [
          { text: 'Two years of data for CAIGE accessions genotyped with the Illumina Infinium™ Wheat Barley 40K v1.1 SNP array, provided by InterGrain Pty Ltd', doi: doi('AMFC6F') },
          { text: 'Two years of data for CAIGE accessions genotyped by the AGG Strategic Partnership with the Illumina Infinium™ Wheat Barley 40K v1.2 SNP array', doi: doi('NIPYNS') },
        ],
      },
    ],
  },
  {
    name: 'Chickpea',
    array: 'The AGG chickpea collection is being genotyped with the Illumina Infinium™ Pulse 30K SNP array.',
    releases: [
      { date: '3rd December 2024', iso: '2024-12-03', text: 'First batch of 11,071 AGG chickpea PGR genotypes released', doi: doi('SQFKJW'), count: 11071 },
      {
        date: '5th May 2025',
        iso: '2025-05-05',
        text: 'Second batch of AGG chickpea PGR genotypes released, including 1,813 additional accessions',
        doi: doi('ECQ4NC'),
        count: 11071 + 1813,
      },
    ],
  },
  {
    name: 'Lentil',
    array: 'The AGG lentil collection is being genotyped with the Illumina Infinium™ Pulse 30K SNP array.',
    releases: [{ date: '14th March 2025', iso: '2025-03-14', text: 'First batch of 6,308 AGG lentil PGR genotypes released', doi: doi('T0TDAS'), count: 6308 }],
  },
  {
    name: 'Field pea',
    array: 'The AGG field pea collection is being genotyped with the Illumina Infinium™ Pulse 30K SNP array.',
    releases: [{ date: '8th August 2025', iso: '2025-08-08', text: 'First batch of 5,635 AGG field pea PGR genotypes released', doi: doi('A6WGYS'), count: 5635 }],
  },
  {
    name: 'Lupin',
    array: 'The AGG lupin collection is being genotyped with the Illumina Infinium™ Pulse 30K SNP array.',
    releases: [{ date: '13th November 2025', iso: '2025-11-13', text: 'First batch of 1,519 AGG lupin PGR genotypes released', doi: doi('FVTFIL'), count: 1519 }],
  },
  {
    name: 'Mung bean',
    array: 'The AGG mung bean collection is being genotyped with DArTseq.',
    releases: [{ date: '10th November 2026', iso: '2026-11-10', text: '1,973 AGG mung bean PGR genotypes released', doi: doi('FPM73V'), count: 1973 }],
  },
];

/** The genotypes a crop has now, from its latest release with a count. */
export const latestCount = (crop: Crop) => crop.releases.findLast((release) => release.count)?.count ?? 0;

/* Digital tools */

export const toolsIntro: ReactNode[] = [
  'Digital tools are being developed to make the crop diversity within the AGG collection highly accessible to researchers and breeders, without the need for advanced bioinformatics skills.',
  'We are working with international partners to build the digital infrastructure required for the seamless integration of genebank genomics across genebanks.',
  <>
    Source code for all digital tools developed by the Partnership is available on GitHub:{' '}
    <a href="https://github.com/plantinformatics">https://github.com/plantinformatics</a>
  </>,
];

export interface Tool {
  name: string;
  url: string;
  /** `--<name>-color`, for our products */
  color?: string;
  text: ReactNode[];
  picture?: Picture;
}

export const tools: Tool[] = [
  {
    name: 'Pretzel',
    url: 'https://agg.plantinformatics.io/',
    color: 'var(--pretzel-color)',
    text: [
      'Pretzel is an interactive web application designed to enable rapid translation of genomics outputs for any species into concrete answers to research and breeding questions.',
      <>
        The <a href="https://agg.plantinformatics.io/">AGG-branded Pretzel instance</a> is loaded with all the AGG genotype data as it is
        released, together with datasets to enable connection of the AGG to research and breeding knowledge.{' '}
        <a href="https://agg.plantinformatics.io/signup">Create your free account</a> and start using Pretzel today!
      </>,
    ],
    picture: {
      src: `${blob}/user-stories/user-story-3/zooming-to-wapo1-and-qtls.gif`,
      alt: 'Zooming in on chromosome 7A to show WAPO1 falling within a set of overlapping yield QTL intervals.',
      width: 1403,
      height: 929,
    },
  },
  {
    name: 'Genolink',
    url: 'https://genolink.plantinformatics.io/',
    color: 'var(--genolink-color)',
    text: [
      <>
        Genolink is middleware that connects genebank PGR passport data stored in <a href="https://www.genesys-pgr.org/">Genesys-PGR</a>{' '}
        with genotype data stored in BrAPI-compliant databases such as <a href="https://gigwa.southgreen.fr/gigwa/">Gigwa</a>.
      </>,
    ],
    picture: {
      src: `${blob}/strategic-partnership/home/genolink-barley-passport-search.png`,
      alt: 'Genolink listing AGG barley accessions with their passport data, beside a panel of filters',
      width: 1834,
      height: 875,
    },
  },
  {
    name: 'Fairybread',
    url: 'https://fairybread.plantinformatics.io/',
    color: 'var(--fairybread-color)',
    text: [
      <>
        Fairybread enables genetic diversity in the AGG to be visualised and explored together with the passport data sourced from{' '}
        <a href="https://www.genesys-pgr.org/">Genesys-PGR</a> via Genolink.
      </>,
    ],
    picture: {
      src: `${blob}/strategic-partnership/home/fairybread-barley-pca-by-region.png`,
      alt: 'Fairybread showing a PCA plot of AGG barley coloured by region, above a table of passport data',
      width: 1519,
      height: 900,
    },
  },
  {
    name: 'Lamington',
    url: 'https://github.com/plantinformatics/lamington',
    text: ['Lamington is an R Shiny application for exploring genetic diversity among sets of accessions and defining core sets using CoreHunter3.'],
    picture: {
      src: `${blob}/strategic-partnership/home/lamington-pca-plot.png`,
      alt: 'Lamington showing a PCA plot of accessions coloured by level of improvement',
      width: 1604,
      height: 913,
    },
  },
  {
    name: 'Shortbread2',
    url: 'https://github.com/plantinformatics/shortbread2',
    text: [
      'Shortbread2 is a Nextflow pipeline for calling SNPs from short read sequencing data using GATK. Using Shortbread2, resequencing data can be rapidly re-mapped to any genome assembly, assisting with the linking of research and breeding knowledge to the AGG.',
    ],
  },
  {
    name: 'Brioche',
    url: 'https://github.com/plantinformatics/brioche',
    text: [
      <>
        Brioche is a Nextflow pipeline for the mapping of genotype array probes (such as from the Illumina Infinium™ SNP arrays being used
        in the Partnership) to determine genomic positions and REF/ALT alleles of markers. In addition, Brioche is able to in-silico
        genotype assemblies to enable the integration of pan genomes with AGG genotype data. See this in action in{' '}
        <Link href="/Pretzel/User-Stories/User-story-3/#reproducing-the-haplotype-classification-from-kuzay-et-al-2019">User Story 3</Link>!
      </>,
    ],
  },
];

export const passportExport = {
  heading: 'Exporting passport information for genotyped AGG accessions from Genolink',
  text: (
    <>
      See the <Link href={passportLink.href}>Genolink documentation</Link>.
    </>
  ),
};

/* Documentation and Training */

export const docsIntro: ReactNode[] = [
  <>
    Documentation is available at the <Link href="/Pretzel/">Pretzel documentation page</Link>.
  </>,
  'The documentation is organised into three main sections:',
];

export const userStoriesIntro =
  'These are worked examples structured around real breeding and research questions with step-by-step instructions on how to reproduce the analysis. We want these to be relevant to industry so if you have a suggestion, or would like to work on a User Story together, please get in touch.';

export const userStories: { label: string; title: string; href: string; picture: Picture }[] = [
  {
    label: 'User Story 1',
    title: 'Identifying virus resistant PGRs using Pretzel',
    href: '/Pretzel/User-Stories/User-story-1/',
    picture: {
      src: `${blob}/user-stories/user-story-1/agg-accessions-sorted-at-snp.png`,
      alt: 'The trait-linked SNP row highlighted with its Alt cell green, and accessions carrying the Alt allele sorted to the left',
      width: 2940,
      height: 1530,
    },
  },
  {
    label: 'User Story 2',
    title: 'Filtering AGG wheat accessions for stripe rust resistance gene Yr34/Yr48',
    href: '/Pretzel/User-Stories/User-story-2/',
    picture: {
      src: `${blob}/shared/yr34-yr48-haplotype-matches-chr5a.png`,
      alt: 'Genotype table for the end of wheat chromosome 5A, with the haplotype alleles marked green and the closest matching accessions listed first.',
      width: 1437,
      height: 923,
    },
  },
  {
    label: 'User Story 3',
    title: 'From SSRs to pan genomes with Pretzel: Two decades of wheat yield QTLs on chromosome 7A',
    href: '/Pretzel/User-Stories/User-story-3/',
    picture: {
      src: `${blob}/strategic-partnership/home/wapo1-genotypes-chr7a.png`,
      alt: "Pretzel's genotype table for AGG wheat accessions near WAPO1 on chromosome 7A",
      width: 1044,
      height: 683,
    },
  },
];

export const docSections: { name: string; text: ReactNode }[] = [
  {
    name: 'Use Cases',
    text: (
      <>
        <Link href="/Pretzel/Use-Cases/">Use Cases</Link> are examples of specific ways Pretzel can be used. The basis for Use Cases can be
        proposals by industry or based on parts of User Stories.
      </>
    ),
  },
  {
    name: 'Basic Functions',
    text: (
      <>
        <Link href="/Pretzel/Basic-Functions/Search-tab/">Basic Functions</Link> describe the layout of the Pretzel application and its core
        features.
      </>
    ),
  },
];

/* Community of Practice */

export const communityIntro =
  'The Partnership engages with the Australian grains industry through the Australian Grains Genebank Community of Practice. Topics covered include updates on outputs, demonstration of digital tools and consultation around policy changes. Industry is encouraged to propose topics for future sessions.';

export interface Session {
  date: string;
  iso: string;
  text: string;
}

export const sessions: Session[] = [
  { date: '18th October 2023', iso: '2023-10-18', text: 'Genomic data generation, access and use' },
  { date: '15th November 2023', iso: '2023-11-15', text: 'Review high priority characterisation traits for industry' },
  { date: '13th December 2023', iso: '2023-12-13', text: 'End User use-case development for bio-digital tools' },
  { date: '20th February 2024', iso: '2024-02-20', text: 'Depositing seed and trait data into the AGG' },
  { date: '14th May 2024', iso: '2024-05-14', text: 'Development of core diversity and subsets from the AGG collection' },
  { date: '18th June 2024', iso: '2024-06-18', text: 'AGG Acquisition Policy – Industry Agreed Genotyping Assays' },
  { date: '23rd July 2024', iso: '2024-07-23', text: 'Industry examples using AGG digital tools: An Introduction to User Stories' },
  { date: '17th September 2024', iso: '2024-09-17', text: 'User Story 2: Filtering AGG wheat accessions for stripe rust resistance gene Yr34/Yr48' },
  { date: '6th November 2024', iso: '2024-11-06', text: 'User Story 3: From SSRs to pan genomes with Pretzel: Two decades of wheat yield QTLs on chromosome 7A' },
  { date: '26th March 2025', iso: '2025-03-26', text: 'Making genotypic data interoperable: What is it, why is it important and how do you achieve it?' },
  { date: '28th May 2025', iso: '2025-05-28', text: 'Trait characterisation in Brassica and Oat' },
  { date: '20th August 2025', iso: '2025-08-20', text: 'Linking genebank passport and genotype data with Genolink' },
  { date: '23rd October 2025', iso: '2025-10-23', text: 'Insights from Genotyping Core Crops in the Australian Grains Genebank' },
  { date: '31st March 2026', iso: '2026-03-31', text: 'A FAIR data vision for the Australian grains industry' },
  { date: '18th June 2026', iso: '2026-06-18', text: 'Introducing the complete AGG barley collection: 27,242 genotypes, Beyond FAIR' },
  { date: '28th October 2026', iso: '2026-10-28', text: 'AGG online portal change: Using Genesys to search for and request germplasm' },
];

const email = 'adam.dimech@agriculture.vic.gov.au';

export const communityContact: ReactNode[] = [
  <>
    Slides and recordings of past sessions are available on request from <a href={`mailto:${email}`}>{email}</a>.
  </>,
  <>
    If you are interested in receiving updates about upcoming Community of Practice sessions, please email{' '}
    <a href={`mailto:${email}`}>{email}</a>.
  </>,
];

/* Workshops */

export const workshops: Session[] = [
  { date: '6th June 2025', iso: '2025-06-06', text: 'Australasian Plant Breeding Conference 2025, Fremantle, Perth, Australia' },
  {
    date: '15th September 2025',
    iso: '2025-09-15',
    text: '8th International Food Legume Research Conference and 5th Australian Pulse Conference in Perth, Western Australia',
  },
  { date: '21st August 2026', iso: '2026-08-21', text: 'Australian Barley Technical Symposium, Geelong, Victoria' },
];

export const workshopMaterials = (
  <>
    Training materials from previous workshops are available here: <Link href="/Workshops/workshops/">Workshops</Link>
  </>
);

/** The section headings, as on the page. */
export const headings = {
  genotypes: 'Genotype data',
  tools: 'Digital tools',
  docs: 'Documentation and Training',
  userStories: 'User Stories',
  community: 'Community of Practice',
  workshops: 'Workshops',
};
