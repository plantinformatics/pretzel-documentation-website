---
title: "Visualise genotype data for a subset of accessions around specific genomic regions"
---

:::note

This use case assumes that a genomic region of interest has already been identified. This can be done from either of the following use cases:

- [Finding the genomic location of markers or genes by ID](Finding-the-genomic-location-of-markers-or-genes-by-id.md)
- [Finding a marker or gene on a genome](/Use-Cases/Finding-a-marker-or-gene-on-a-genome/)

This specific example continues on from [Finding the genomic location of markers or genes by ID](Finding-the-genomic-location-of-markers-or-genes-by-id.md)

:::

Click back onto the Explore tab and search for a genotype dataset and add it to the view then in the view, click on the axis title. This dataset can be found on [agg.plantinformatics.io](https://agg.plantinformatics.io/)

    Hordeum vulgare - MorexV3 - Genotypes - AGG Filled Release 1

![Explorer search for AGG genotypes with the filled release 1 dataset expanded, and the Barley_MorexV3 chr1H axis title outlined in red.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/genotype-dataset-search-axis-title.png)

Within the window that pops up, click the far right hand button up the top to open the axis

![Axis title menu for Barley_MorexV3 chr1H, with the diagonal arrow button that opens the axis outlined in red.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/open-axis-button-in-menu.png)

Close the axis title menu by clicking the "X" button in the top right corner

![Axis title menu above the opened chr1H axis, with the close button in its top right corner outlined in red.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/close-button-in-axis-menu.png)

Click and drag over the area of interest along the axis to select a region on the chromosome and click the zoom button below the axis

![Opened chr1H axis with red boxes around a small selected region near AVRIG00246 and the Zoom button below the axis.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/selected-region-and-zoom-button.png)

If needed, reselect a given area to zoom in further to select only the required features

![Chromosome 1H zoomed to individual features, with a region selected around AVRIG00246 and the Genotypes tab outlined in red.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/zoomed-region-with-selected-features.png)

Click the Genotype tab in the right hand panel to switch to Genotype view then press the button highlighted by the red arrow in the screenshot

![Genotypes tab listing markers in the selected region, with the small button beside the tab name outlined in red.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/genotypes-tab-pop-out-button.png)

In the resulting box that pops up, click desired samples (ctrl click to select multiple samples), the click "VCF lookup" button at the bottom of the pop up window. The selected samples will display in the bottom text box

![Sample selection window with red boxes around the sample list, the selected samples and the VCF Lookup button.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/sample-selection-vcf-lookup-dialog.png)

Genotypes for the selected samples in the selected genomic region are displayed in the right hand panel

![Genotypes panel outlined in red, showing colour-coded 0, 1 and 2 calls for each selected sample at markers in the region.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/visualise-genotype-data-for-a-subset-of-accessions-around-specific-genomic-regions/genotypes-for-selected-samples.png)
