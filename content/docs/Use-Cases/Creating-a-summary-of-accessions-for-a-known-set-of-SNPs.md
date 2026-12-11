---
title: "Creating a summary of accessions for a known set of SNPs"
---

In this Use Case, a summary of genotypes for AGG Plant Genetic Resources can be simply and rapidly visualised. For example, a user may wish to view the genotypes for a set of accessions of interest at a small subset of trait linked markers, to make a decision on which accessions to use in an experiment. In this example we will use Pretzel to display a summary of a set of AGG barley Plant Genetic Resources at two markers
AVRIG00246  and AVRIG00484.

![Using VCF Genotype Search: choosing a barley VCF, selecting three samples, entering two marker names and clicking Search.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/vcf-genotype-search-demo.gif)

## Loading a VCF and selecting samples 
Click on the Search tab in the left navigation panel.
![Mouse pointer on the Search tab at the top of the left panel in Pretzel.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/creating-a-summary-of-accessions-for-a-known-set-of-snps/search-tab-in-left-panel.jpg)
While in the search tab, find the VCF Genotype Search box. 
Within the box, select your VCF to search.
![VCF Genotype Search box with the VCF to search menu open and the barley MorexV3 AGG genotypes highlighted.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/vcf-to-search-menu.jpg)
This will load the VCF and give you a list of all the available samples.
If one is clicked it will automatically be added into selected samples input box.
![One sample highlighted in the VCF sample list and added to the selected samples box below it.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/one-sample-selected.jpg)
### (Optional) Loading multiple samples 
:::note

It is recommended to only select a small number of samples (up to 1000). The interface may become unresponsive if a larger number of samples are selected. If it does become slow refresh the page to restart.

Should there be a need for a large number of samples (>1000), please don't hesitate to [contact us](mailto:gabriel.keeble-gagnere@agriculture.vic.gov.au).

:::

To select a range of samples, hold down the CRTL key and select another sample in the list.
![Three consecutive samples highlighted in the VCF sample list and all added to the selected samples box.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/range-of-samples-selected.jpg)
## Adding features to be searched
Within the Features input text box, paste your feature IDs.
The one used in this example is:
``` text title="Feature names"
AVRIG00246
AVRIG00484
```
![Markers AVRIG00246 and AVRIG00484 typed in the Features input box, with the pointer on the Search button.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/use-cases/creating-a-summary-of-accessions-for-a-known-set-of-snps/marker-names-and-search-button.jpg)
## End output
![Genotypes tab showing results for two markers across three barley accessions, with the markers also labelled on chromosome 1H.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/genotype-results-table.jpg)

## (Optional) Selecting additional features from the view

![Splitting the barley 1H axis, zooming in and selecting a region near AVRIG00484 to add its markers to the genotype table.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/adding-features-from-axis-selection.gif)
