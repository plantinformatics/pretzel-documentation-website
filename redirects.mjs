/** Old page addresses, and where each one goes now. Add a line here when renaming a page. */
const moved = {
  '/aggdocs/': '/Pretzel/Use-Cases/Finding-a-marker-or-gene-on-a-genome-using-dna-sequence/',
  '/AGG-User-group-documentation/Finding-a-marker-or-gene-on-a-genome/':
    '/Pretzel/Use-Cases/Finding-a-marker-or-gene-on-a-genome-using-dna-sequence/',
  '/AGG-User-group-documentation/View-a-summary-of-accessions-for-a-searched-subset-of-markers/':
    '/Pretzel/Use-Cases/Visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/',
  '/AGG-User-group-documentation/Visualise-the-location-of-a-subset-of-markers/':
    '/Pretzel/Use-Cases/Finding-the-genomic-location-of-markers-or-genes-by-id/',
  '/AGG-User-group-documentation/Use-case-3/': '/Pretzel/Use-Cases/',
  '/Use-Cases/Visualise-the-location-of-a-subset-of-markers/':
    '/Pretzel/Use-Cases/Finding-the-genomic-location-of-markers-or-genes-by-id/',
  '/Use-Cases/Finding-a-marker-or-gene-on-a-genome/':
    '/Pretzel/Use-Cases/Finding-a-marker-or-gene-on-a-genome-using-dna-sequence/',
  '/Use-Cases/Finding-the-genomic-location-of-a-subset-of-markers/':
    '/Pretzel/Use-Cases/Finding-the-genomic-location-of-markers-or-genes-by-id/',
  '/Basic-Functions/Axis-flip-orientation/': '/Pretzel/Basic-Functions/Axis-Title-menu-layout/',
  // deprecated, so people can find it on GitHub instead
  '/lamington/setup/': 'https://github.com/plantinformatics/lamington',
  // Pretzel's sections used to be at the top level. Keep this last, as the first match is used.
  '/:section(Basic-Functions|Self-Hosting|Use-Cases|User-Stories)/:page*': '/Pretzel/:section/:page*/',
};

export const redirects = Object.entries(moved).map(([source, destination]) => ({
  source,
  destination,
  permanent: true,
}));
