---
title: "Search tab"
---

## VCF Genotype Search

This search allows a user to view the genotypes for a set of accessions of interest at a small subset of markers. The user only needs to know the accessions of interest and marker names to generate a summary table in a few seconds.
 

![Using VCF Genotype Search: choosing a barley VCF, selecting three samples, entering two marker names and clicking Search.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/vcf-genotype-search-demo.gif)

### VCF Genotype Search inputs 

This search requires two inputs, the names of the samples to be searched and the feature names. Some example inputs are shown below:

``` text title="Sample names"
AGG409647BARL1-B00001-1-03
AGG409740BARL1-B00001-1-04
AGG410003BARL1-B00001-1-05
```
``` text title="Feature names"
AVRIG00246
AVRIG00484
```

While these inputs can be entered manually, the easiest way to get the sample names is to load a VCF file and select the samples of interest.

Within the box, first select your VCF to search. This will load the VCF and give you a list of all the available samples.
![VCF Genotype Search box with the VCF to search menu open and the barley MorexV3 AGG genotypes highlighted.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/vcf-to-search-menu.jpg)

If anything is entered into the Search/Filter box, the list will be filtered to match the search term. Clicking on a sample will add it to the list of samples to be searched.

![One sample highlighted in the VCF sample list and added to the selected samples box below it.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/one-sample-selected.jpg)

Features can be added by entering the feature names into the Features input text box.
#### (Optional) Loading multiple samples 
:::note

The following search has only been tested up to 1000 samples. The interface will become extremely slow if a larger number of samples are selected. If it does become slow refresh the page to restart.

:::

To select a range of samples, hold down the CTRL key and select another sample in the list.
![Three consecutive samples highlighted in the VCF sample list and all added to the selected samples box.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/range-of-samples-selected.jpg)



### View results
Once the search button is pressed the results will be displayed in a table on the right hand panel in the Genotypes tab.
![Genotypes tab showing results for two markers across three barley accessions, with the markers also labelled on chromosome 1H.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/genotype-results-table.jpg)

### (Optional) Selecting additional features from the view
Adding additional features to the search can be done by entering the feature names into the Features input text box. Or it can be done by selecting the features from the axis.
![Splitting the barley 1H axis, zooming in and selecting a region near AVRIG00484 to add its markers to the genotype table.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/adding-features-from-axis-selection.gif)


## Feature search

### VCF Search inputs

:::tip[New feature in v3.8.0]

Genotype search now can search partial names. If you don't have the exact name of the feature or if you want to return all the features that match a name you can enter part of the name into the genotypes search bar. Eg. 'VRN', 'yr', 'IWB'

:::

Add the features you want to search into the search bar and click the "Search" button

An example search is shown below:
``` text title="Feature names"
AVRIG33950
IWB31543  
```

![Opening the Search tab, collapsing the VCF Genotype Search box and clicking into the Feature Search input](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/feature-search-box-opened.gif)

### View results
 
The search results will be displayed under the Feature Search box. To view the results and its location on the genome, click the green plus icon on the left side of each search result. This will load in the relevant chromosome with a blue arrow pointing to the feature. The arrow can be clicked on to display the feature name. 

![Running a feature search for two markers, then adding result chromosomes with the green plus icons so blue arrows mark each feature](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/feature-search-results-on-axes.gif)

### Adding or Removing feature names
 
To add additional features to the search, add the new feature names to the existing search and press the search button again.

An example of the new search query is shown below with the new feature **IWB65513**:

``` text title="Feature names"
AVRIG33950
IWB31543
IWB65513
```


![Adding a third marker name to the Feature Search input and searching again, which adds a new blue arrow to both axes](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/adding-feature-to-search.gif)

To remove a displayed feature, simply remove the feature name from the input list and click search again.

![Deleting one marker name from the Feature Search input and clicking Search again](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/removing-feature-from-search.gif)

### To view features between specified features

Brush the axes between the features, and select the Features tab on the right side. All features will be displayed in a table format.

![Brushing the axis between two marked features, then clicking the Features tab, which shows a count of the features selected](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/brushing-axis-between-features.gif)

## DNA Sequence Blast Search

### BLAST search inputs

To perform a BLAST search, please input both a DNA sequence and select a reference genome to search against.

An example search is shown below:


``` text title="DNA sequence"
>WAPO1
ATGAACCTACTGCCTCACCACCACCTGTCGCTGCCGTCTGGGCCTGGCCGCCGCCCCTCCTCTGCGGCGGAGGCGGTGGAGATGGACCCGCGCGTGTGGCGCCGCCTGCCGCAGCCGCTGCTGGACCGCGTGCTGGCGTTCCTCCCGACGCCGTCCTTCCTCCGCGCCCGCGCCGTCTGCCGCCGCTTCTACCACCTCCTCTTCTCCTCCCCGTTCCTCCACTCTCACCTCCTCCACTCCCCGCACCTCCCCTTCTTCGCCTTCGCCGTCCCCTCCGCCGGCCACCTCCTCCTCCTCGATCCCACCTCCCAGCCGCAGGGACCCTCCTGGTTCCTCCTCCCGCTCCCGATCCCAGGTCCCGCCGCGGGGTTCTCGCCGGCTCCCGCGTCCGCTGGCCTGCTGGCGTTCCTCTCCGACGCGTCCGGCCACAAGACGCTGCTCCTCGCCAACCCCATCACGCGCCTCCTCGCCGCGCTGCCGCTCGGCCCCACGCAGCGCCTCTCCCCCACCGTCGGCCTGGCCGCGGGGTCGACGTCCATCATCGCCGTCGTGGCTGGCGACGACCTCGTGTCCCCTTTCGCCGTCAAGAACATCTCCGTCGACACCTTCGTCGCCGACGCCGCCTCCGTCCCGTCCTCCGGCTTCTGGGCCCCCAGCTCCCTCCTGCCACGCCTGTCCTCCCTCGATCCTCGCGCCGGCATGGCCTTCGCCTCCGGAAGGTTCTACTGCATGAGCTCGTCGCCGTTCGCGGTTCTCGTGTTCGACGTGGCGGCGAACGTCTGGAGCAAGGTGCAGCCGCCGATGAGGCGGTTCCTGCAGTCGCCGGCGCTGGTCGAGCTCGGCGGCGGCAGGGAGGGCTCGGGCACCGCAAGGGTGGGGCTCGTCGCGTCCGTGGAGAAGAGCCGTCTCAGCGTGCCGCGGAGCGTGCGCGTCTGGACACTGCGCGGCAGAGGAGGCTCCGGCGGCGGCGGCGGCGCGTGGAGCGAGGTGGCGCGGATGCCGCAGGACGTGCACGCGCAGTTCGCGGCGGCGGAGGGCGGCCGCGGGTTCGAGTGCGCAGCGCACGGCGACTTCGTCGCGCTAGCGCCCCGCGGCGGGCCGGCAGCCGTGCCGGTGCCGACGACCGTGCTCGTGTTCGACTCGCGCCGCGACGAGTGGCGGTGGGCGCCACCATGCCCATACGTCGGGCACGGCATGGCCGCAGTGGTCAACGGCGGAGGCGCGGGGTTCCGGGTCCTCGCGTACGAGCCACGCCTGGCGACGCCGGCCATCGGCCTTCTGGACGCCACGACGCCGGTGGCTTTGCATGGGATGCATGGTTAG
```
``` text title="Reference genome"
Triticum aestivum - Genome - IWGSC_RefSeq_v2.1
```

### Optional inputs
The following search parameters can also be added to search to filter the returned results. 

| Search Parameter   | Description                                         |
| :----------------- | :-------------------------------------------------- |
| **Rows**           | The number of results returned from the search      |
| **Length of Hit**  | The **minimum** length of a match                   |
| **% Identity**     | The **minimum** similarity value for a match        |
| **% Coverage**     | The **minimum** coverage for a match                |


![Entering a DNA sequence in the BLAST search box, choosing a reference genome below it and clicking Search](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/blast-search-inputs-and-filters.gif)

### View Results 

To view results, the user can select/deselect the hits by clicking on square boxes under the view tab in the raw output data. Further, by clicking on the expand arrow (top right corner of BLAST output), the user can view the BLAST results in table format and can also select/deselect the samples.  

![Ticking and unticking BLAST hits to show or hide them on chromosome axes, then expanding the results into a full table](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/basic-functions/search-tab/blast-results-hit-selection.gif)
