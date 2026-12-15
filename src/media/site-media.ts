import { mediaAddress, storeAddress } from '../../scripts/lib/media.mjs';

/** The photo behind the picture that a link to the Strategic Partnership page shows. */
export const wheatField = 'home/wheat-field';

/** What the site's own code uses, so that builds keep these files as well as the ones in pages. */
export const siteMedia = [
  mediaAddress(wheatField),
  storeAddress('images/home/agriculture-victoria-and-grdc-logos.svg'),
  // the landing page prototype
  storeAddress('images/genolink/user-guide/passport-filters-wheat-crop.png'),
  storeAddress('images/fairybread/user-guide/wheat-plot-and-table.png'),
  storeAddress('images/shared/yr34-yr48-haplotype-matches-chr5a.png'),
];
