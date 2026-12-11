---
title: "Finding genotyped accessions carrying a specific haplotype"
---

:::note[This section assumes some working knowledge of using the [Genotype tab](/Basic-Functions/Genotype-tab/)]

:::

## Introduction
In this example, we will search AGG wheat genotypes (```Triticum aestivum - IWGSC_RefSeq_v2.1 - Genotypes - AGG Filled-in Release 1```) for  accessions carrying the Yr34/Yr48 haplotype located at the end of Chr5A.

![Genotype table for the end of wheat chromosome 5A, with the haplotype alleles marked green and the closest matching accessions listed first.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/yr34-yr48-haplotype-matches-chr5a.png)

:::note[For more information on how we found the accessions carrying Yr34/Yr48 where located at the end of Chr5A using Pretzel please see [User Story 2](/User-Stories/User-story-2/).]

:::

## Finding the VCF file

Start by adding the VCF file which contains all of the AGG wheat accessions that we will eventually search. This can be found using the search pannel on the left hand side of the screen and searching for ```agg wheat filled```. This should help us find ```Triticum aestivum - IWGSC_RefSeq_v2.1 - Genotypes - AGG Filled-in Release 1```.

![Typing agg wheat fi in the dataset search box, narrowing the list to the two AGG wheat genotype datasets.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/searching-for-agg-wheat-dataset.gif)

## Navigating to the region of interest

We are interested in the end of ```Chr5A```, so open up dataset and load in ```Chr5A```.
Next, to want to navigate to the end of ```Chr5A```.
This can be done by clicking and dragging over the region of interest and pressing the zoom button that appears at the bottom.
Then select the region again, making sure to cover up to the end of the chromosome. 
This is done to select the features we want to visualise. Next, open the Genotypes tab in the right panel, which displays the selected SNPs.

![Loading wheat chromosome 5A, zooming in and selecting the end of it, then opening the Genotypes tab to list the selected SNPs.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/selecting-end-of-chr5a.gif)

## Selecting the haplotype

To add the haplotype we want to search, click on the specific allele located in the REF and ALT columns. If you made a mistake, you can click on the same allele again to de-select it.

:::note[Example specific information]

To search for Yr34/Yr48, we can use the pattern identified already in [User Story 2](/User-Stories/User-story-2/).
![Genotype table for the end of wheat chromosome 5A, with the haplotype alleles marked green and the closest matching accessions listed first.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/yr34-yr48-haplotype-matches-chr5a.png)

:::

![Clicking Ref and Alt alleles in the genotype table to define the Yr34/Yr48 haplotype, each chosen allele gaining a dashed outline.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/defining-haplotype-by-clicking-alleles.gif)

## Filtering the accessions for the haplotype
Once the haplotype has been defined, open up the sample selection menu by clicking on the cog icon within the Genotypes tab and select the "Filter by defined haplotype" option. 
This will filter the accessions for only those that match the selected haplotype.
This will then update the number of haplotypes and update the list of selectable accessions in the sample selection menu.

In this example, we see a change from AGG wheat 12,606 accessions (the full list of accessions in the file) to a filtered list of 333 accessions which match this exact haplotype.

![Ticking Filter by defined Haplotype in the sample selection menu, which cuts the list from 12,606 accessions to 333.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/filter-by-defined-haplotype.gif)

## Viewing and using the results

There are a couple of ways to view the results; the easiest is to display this within Pretzel.
By going down to the accessions selection box click on the first accession, hold ```Shift``` then scroll down to the bottom of the list to select the last accession.

This should select all 333 of the filtered accessions. Then click ```VCF Search``` to load the genotypes for these accessions into the genotype table.

![Clicking the first accession, scrolling to the end of the list and selecting all the filtered accessions for VCF Lookup.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/selecting-all-filtered-accessions.gif)


![Scrolling the genotype table of filtered accessions, whose matching rows form solid blue and orange bands.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/filtered-accession-genotypes-table.gif)

## Exporting the results (optional)

There are two main ways to export the results of the search. The first is to export the genotype table as a VCF file. This can be done by clicking the ```VCF Download``` button above the genotype table.
![VCF Download button outlined in red above the genotype table.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/vcf-download-button.png)

The other way to export is within the accession selection menu. This can be done by clicking the ```copy to clipboard``` button. This will copy the list of accessions to the clipboard in a list.
![Copy to clipboard button outlined in red beside the filtered count of 333 in the sample selection menu.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/finding-genotyped-accessions-carrying-a-specific-haplotype/copy-accessions-to-clipboard-button.png)
