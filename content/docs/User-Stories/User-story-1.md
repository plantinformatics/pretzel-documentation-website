---
title: "User Story 1 – Identifying virus resistant PGRs using Pretzel"
---

Overview of Key Steps To Visualise Results in Pretzel

1. Project genetic map QTL into Cameor v1 genome assembly

2. Integrate genes and KASP markers

3. Identify sbm-1 gene with BLAST search

4. Examine WGS genotypes around the sbm-1 gene to identify haplotype shared by resistant accessions

5. Identify Multispecies Pulse 30K SNP array marker(s) that tag the haplotype

6. Examine PGRs from the AGG using the identified marker(s) to identify PGRs likely carrying the PSbMV resistance allele

<!-- 
Removed this video tutorial because the ways to access the datasets have changed.
## Video tutorial

<iframe width="1020" height="630" src="https://www.youtube.com/embed/7bd6uX_NvZw?si=lrJGFGMdBA3akTV9" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe> -->

## Step by step instructions with screenshots

To quickly filter for all datasets used for this user story use the catagory drop down menu in the 'Explorer' tab and select User Story 1.

![The Category drop-down in the Explorer tab set to User Story 1, with only the matching field pea datasets listed below](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/category-filter-in-explorer.png)

In the 'Explorer' tab and Datasets box find

    Field pea PSbMV QTL mapped in Kaspa x Yarrum
and select

    Ps VI
![The field pea PSbMV QTL dataset expanded in the Explorer tab, with the pointer on the button that loads Ps VI](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/load-ps-vi-qtl.png)


In the same 'Explorer' tab and Datasets box find

    Field pea genetic map SNP markers anchored to genome assembly (Cameor v1)
and select 

    chr1LG6
![The anchored SNP markers dataset expanded with chr1LG6 highlighted, beside the Ps VI axis and its three QTL boxes](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/load-anchored-snp-markers.png)

![Green lines join the Kaspa x Yarrum Ps VI axis to assembly chr1LG6, many crossing because the two run in opposite directions](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/genetic-map-aligned-to-assembly.png)


In the centre view click on the title of the axis at the top

    Kaspa x Yarrum : Ps IV
This will bring up the axis title menu on screen. Click the middle button to invert the orientation of the axis
![The axis title menu open over the Kaspa x Yarrum Ps VI axis, with the middle button that inverts the axis highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/axis-menu-invert-button.png)
To close this box press the top right "x" button 
![The close button highlighted on the axis title menu; with the Ps VI axis inverted, most alignment lines no longer cross](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/close-menu-after-inverting-axis.png)

### (Optional) Display the position and name of QTL
On the left axis locate the 3 boxes and click on one of them
![The three small blue QTL boxes highlighted beside the Ps VI axis, just below 50 on its scale](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/qtl-boxes-on-axis.png)
An arrow should appear on left of the axis and click the arrow to bring the up name
![A blue arrow highlighted on the left of the Ps VI axis, level with the three QTL boxes](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/qtl-position-arrow.png)

### (Optional) Resize the display
Navigate to the 'View' tab, scroll down till you find the slider titled 'Outside Axis Margin' and reduce this value to increase the distance between axes in the visualisation

    Outside Axis Margin
![The Outside Axis Margin slider highlighted in the View tab; the QTL is now labelled PSbMV_Y on the Ps VI axis](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/outside-axis-margin-slider.png)

### Displaying features within the axis
In the centre view click on the title of the right axis at the top to bring up the same menu from earlier. This time, click on the right most button to display features. Then close it using the same "x" button in the top right hand corner.

![The chr1LG6 axis title, the right-most menu button that shows features, and the close button, each highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/axis-menu-split-button.png)

### Load KASP marker positions in the genome assembly
In the 'Explorer' tab and Datasets box find

    Field pea KASP markers for PSbMV (Swisher 2020)
and select 

    chr1LG6
![The KASP markers dataset loaded for chr1LG6, with the marker position highlighted near the bottom of the split assembly axis](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/load-kasp-marker-positions.png)

### Locate sbm-1 gene in genome assembly using BLAST search
Navigate to 'Search' tab, scroll down to DNA Sequence Blast Search and input the following text into the search box

    >AY423375.2
    GGAGAAAGAAACCGAGAGAGAGCAAAAATGGTTGTAGAAGAAACCCCCAAATCCATCATCACCGACGATCAAATCACAACAAACCCTAATCGCGTTATCGAAGACGACAACAATCTTGAAGAAGGAGAGATCCTCGATGAAGACGATTCCTCCGCCACTTCCAAACCCGTCGTCCACCAACCTCACCTCCTCGAGAATTCTTGGACTTTCTGGTTTGATACCCCCGCAGCAAAATCCAAACAAGCCGCTTGGGGTAGCTCAATGCGACCCATCTACACTTTCTCCACTGTTGAAGAGTTTTGGAGCATTTACAATAACATTCATCATCCTGGTAAGTTGGCTGTGGGAGCAGATTTCTATTGTTTCAAGCATAAAATTGAACCTAAATGGGAGGATCCCATTTGTGCTAATGGTGGGAAATGGACTGCGAACTATCCGAAGGGAAAATCTGATACCAGTTGGTTATACACGTTGTTGGCAATGATTGGAGAACAATTTGATCATGGAGATGAAATTTGCGGAGCGGTTGTGAATGTAAGGGGTAGGGCTGAGAAGATTTCTATTTGGACTAAGAATGCTTCAAATGAAGCTGCTCAGGTGAGCATTGGAAAACAGTGGAAGGAGTTTCTTGATTATAATGAGACCATGGGCTTTATATTTCATGATGATGCAAGGAAACTCGACAGAAATGCTAAAAACAAATATGTTGTGTGAACTGTATTGCGTTCTTACATGGTAGCAAACTAGCAATTGCATGAGATGCCTCTCCGATATTCAACATGTTGCTTAATGCTTTCTAAGCCTTTTAAATCTCGTATTGAGTAGTATTTCCAGATTTGTGTGCGGATAATCTTTTGACTGTAGACGATGTTTCATCAATAATAGAGTGATTTAGTCAAAAAAAAAA

![The sbm-1 sequence pasted into the DNA Sequence Blast Search box in the Search tab](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/blast-sequence-input.png)

Scroll down even further and select

    Field pea reference genome (Cameor v1)

![The Reference to search drop-down list open, offering the field pea reference genome Cameor v1](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/blast-reference-genome-list.png)

This will then make the search button clickable and then press the search button. 

![The Search button highlighted and enabled now that the field pea reference genome is selected](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/blast-search-button.png)

Scroll up and a new tab will appear in the DNA Sequence Blast Search titled "Blast output". Click the tab to display the results (they may take some time to arrive). Clicking the button at the top of the table will maximise the table.

![The Blast Output tab listing five hits on chr1LG6, with its maximise button highlighted and the hits marked on the axis](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/blast-output-tab.png)

### (optional) Inspect BLAST results

Full details of the BLAST results are shown in the table. Control the hits shown in the view by checking/unchecking the view column.

![The enlarged BLAST results table, listing five hits on chr1LG6 with identity, e-value and positions, and a view checkbox for each](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/blast-results-table.png)

### Zoom to region around sbm-1 gene

Use Pretzel's zoom functions [Zooming the axis](../Basic-Functions/Axis-Title-menu-layout.mdx#zooming-the-axis) to refine the view. Zoom in to the region around the sbm-1 gene.

![The chr1LG6 axis partly zoomed in, with the area around the BLAST hit AY423375.2 highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/zooming-in-on-blast-hit.png)

![Both axes zoomed in closely, with one line joining the PSbMV_Y QTL to the BLAST hits on chr1LG6](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/zoomed-view-around-gene.png)

### Load genome assembly gene annotation

In the Explorer tab, find

    Field pea reference genome annotation (Cameor v1)

and select

    chr1LG6

![The reference genome annotation dataset expanded in the Explorer tab, with the button that loads chr1LG6 highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/load-gene-annotation.png)

### Load whole genome sequence (WGS) based SNP data from resistant and susceptible accessions

In the Explorer tab, find

    Field pea WGS genotype data for resistant and susceptible accessions

and select

    chr1LG6

![The gene annotation shown as purple bars inside the chr1LG6 axis, one of them overlapping the BLAST hits](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/gene-annotation-track.png)

### Select (brush) region around gene

If needed, refine the zoomed region to include the immediate area around the sbm-1 gene.

Click and drag on the right-hand axis to select the region around the gene.

![The WGS genotype dataset and its SNP positions, shown as small ticks inside the right-hand axis, both highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/wgs-snp-track.png)

### Switch to Genotypes tab in right panel

In the right panel, click the Genotypes tab. Click and drag the resize bar to expand the width of the right panel.

![The Genotypes tab and its menu icon highlighted above a table of the SNPs in the brushed region of chr1LG6](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/genotypes-tab-for-brushed-region.png)

### Load genotype data for resistant and susceptible accessions

Click the icon at the right of the Genotypes to open the Genotypes dialog menu. While holding Shift, click on the first sample in the list, scroll down to the bottom and click on the last sample, to select all samples. Then click VCF Lookup.

![The Genotypes dialog with all 13 samples selected, each named as resistant or susceptible, ready for VCF Lookup](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/select-wgs-samples.png)

![The Genotypes table after VCF Lookup, with the newly added sample columns highlighted at the right](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/wgs-genotypes-loaded.png)

### Sort accessions based on haplotype around the KASP marker position

Click on the ALT column in line with the KASP marker (the dark purple square in the 3rd column of the table). The cell should change to a green colour when it has been clicked. This will order the samples based on their allele at this position.

![The KASP marker row highlighted with its Alt cell green, and the four resistant samples sorted to the left sharing the Alt alleles](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/accessions-sorted-at-kasp-marker.png)

### Load Multispecies Pulse 30K SNP array AGG field pea PGR genotype dataset

In the Explorer tab, find

    Field pea AGG 30K genotype data sample

and select

    chr1LG6

![The AGG 30K genotype dataset loaded for chr1LG6, with its single SNP in the region highlighted inside the axis](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/load-30k-array-dataset.png)

### Identify SNP on Pulse 30K array that tags identified haplotype

In the Genotypes tab in the right panel, Pulse 30K positions are now indicated by orange squares in the second column of the table.

![A row of the Genotypes table highlighted, its orange square marking a Pulse 30K SNP that shares the resistant haplotype pattern](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/30k-snp-in-genotypes-table.png)

### Remove WGS data from the view

Click on the axis title at the top of the right-hand axis and click the X to the left of the WGS dataset to remove it from the view.

![The axis title menu listing the loaded datasets, with the X beside the WGS dataset highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/remove-wgs-dataset-button.png)

### Load genotypes from AGG field pea PGR

Click the icon at the right of the Genotypes to open the Genotypes dialog menu. While holding Shift, click on the first sample in the list, scroll down to the bottom and click on the last sample, to select all samples. Then click VCF Lookup.

![The icon beside the Genotypes tab highlighted, above a table that now lists only Pulse 30K SNPs](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/open-genotypes-dialog-icon.png)

![The Genotypes dialog with all 50 AGG samples selected and the VCF Lookup button highlighted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/select-agg-samples.png)

### Sort accessions based on allele at the identified SNP

Click on the ALT column in line with the Pulse 30K marker identified in the previous steps. The cell should change to a green colour when it has been clicked. This will order the samples based on their allele at this position.

![The trait-linked SNP row highlighted with its Alt cell green, and accessions carrying the Alt allele sorted to the left](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-1/agg-accessions-sorted-at-snp.png)
