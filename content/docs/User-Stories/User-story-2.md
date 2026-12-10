---
title: "User Story 2 - Filtering AGG wheat accessions for stripe rust resistance gene Yr34/Yr48"
---

In this User Story we will achieve the following in Prezel:

1. Explore and compare Yellow Rust QTLs on chromosome 5A from *Cheng at al. 2024* and *Tong et al. 2024* (a meta study collecting QTLs from many other studies) defined in different versions of the wheat genome reference assembly (IWGSC RefSeq v1.0 and IWGSC RefSeq v2.1)

2. Identify the Yr34/Yr48 region of 5AL based on results in *Qureshi et al. 2018*

3. Define the Wheat Barley 40K SNP array haplotype carried by wheat accession WAWHT2046 (AGG accession: AGG91389WHEA), the original accession where Yr34 was discovered in *Bariana et al. 2006*, in the Yr34/Yr48 region

4. Filter for AGG accessions matching the Yr34/Yr48 haplotype

## Step by step with screenshots

To quickly filter for all datasets used for this user story use the catagory drop down menu in the 'Explorer' tab and select User Story 2.

![The Category drop-down in the Explorer tab set to User Story 2, with only the matching wheat datasets listed below](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/category-filter-in-explorer.png)


### Explore and compare Yellow Rust QTLs on chromosome 5A

Recent publications Cheng et al. 2024 and Tong et al. 2024 have reported Yellow Rust QTLs on chromosome 5A.

Navigate to the 'Explorer' tab and find the dataset in the list, then click the '+' icon next to it to list the chromosomes for which data is available.

    Triticum aestivum - IWGSC_RefSeq_v1.0 - QTL - Yellow Rust - Cheng 2024

This dataset only includes Yellow Rust QTLs on chromosome 5A. Load chr5A from this dataset by clicking the green '+' next to 'chr5A'.

![The Cheng 2024 Yellow Rust dataset is expanded in the Explorer tab and chr5A loaded, adding an axis with blue QTL bars](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/load-cheng-2024-qtls.gif)

(Optional) Move the bottom panel to the right to better view the contents of the panel and create more vertical space in the visualisation (middle) panel.

![Clicking the toggle button moves the bottom panel to the right of the window, leaving a taller plot of the chr5A axis](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/move-panel-to-right.gif)

Navigate to the 'Explorer' tab and find the dataset

    Triticum aestivum - IWGSC_RefSeq_v2.1 - QTL - Yellow Rust - Tong 2024

This dataset only includes Yellow Rust QTLs on chromosome 5A. Load Chr5A from this dataset.

![The Tong 2024 Yellow Rust dataset is expanded and Chr5A loaded, adding a second axis for IWGSC RefSeq v2.1 with small diamonds](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/load-tong-2024-qtls.gif)

We can now see the QTLs displayed against IWGSC RefSeq v1.0 (intervals shown as bars against the axis) and IWGSC RefSeq v2.1 (peak markers shown as diamonds against the axis).

To increase the size of the diamonds indicating the peak markers from the Tong 2024 QTLs, navigate to the 'View' tab and scroll down to the 'QTL: Diamond Size' slider and increase the value.

![Raising the QTL Diamond Size slider in the View tab enlarges the blue diamonds marking the Tong 2024 QTLs](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/increase-qtl-diamond-size.gif)

(Optional) Still in the View tab, find the slider for 'Outside Axis Margin' and reduce the value to increase the distance between axis in the plot.

![Lowering the Outside Axis Margin slider in the View tab moves the two 5A axes further apart](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/increase-distance-between-axes.gif)

Next we will load SNP positions on the Wheat Barley 40K SNP array in both assemblies, to be able to compare positions across the assemblies.

Find the dataset

    Triticum aestivum - IWGSC_RefSeq_v1.0 - Markers - Wheat Barley 40k v1.1

and load chr5A. Then find the dataset

    Triticum aestivum - IWGSC_RefSeq_v2.1 - Markers - Wheat Barley 40k v1.1

and load Chr5A.

![Chr5A is loaded from the Wheat Barley 40k marker datasets for IWGSC RefSeq v2.1 and then v1.0](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/load-40k-markers.gif)

Green lines are drawn between the positions of markers in each assembly.

### Identify the Yr34/Yr48 region

We will use two genetic maps covering the Yr34/Yr48 region published in *Qureshi et al. 2018* to define our region of interest.

Load the following datasets:

    Triticum aestivum - genetic map - Carnamah x WAWHT2046

    Triticum aestivum - genetic map - WAWHT2046 x AvocetS

    Triticum aestivum - Qureshi 2018 markers anchored to genome assembly IWGSC v2.1

![Two genetic maps covering the Yr34/Yr48 region are added as new axes, then the Qureshi 2018 anchored markers dataset is opened](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/load-genetic-maps-and-markers.gif)

Zoom the axes to focus on the end of 5AL.

![The genome assembly and genetic map axes are zoomed one after another to focus on the end of 5AL](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/zoom-to-end-of-5al.gif)

Navigate to the Search tab and type

    Yr34

into the Feature Search input box, then click Search. The location of Yr34 will be indicated by triangles in the two genetic maps loaded previously. Click the triangles to label them with 'Yr34'.

![Searching for Yr34 in the Feature Search box marks its position on both genetic maps, where clicking the triangles adds labels](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/search-for-yr34.gif)

:::note

We have now related QTLs defined in IWGSC RefSeq v1.0, IWGSC RefSeq v2.1, and two genetic maps. Based on the alignment of the genetic maps from *Qureshi et al. 2018*, it is highly likely that the QTL from *Tong et al. 2024* is Yr34, while the QTL reported in *Cheng et al. 2024* is likely to be a different QTL. Also note the re-arrangement at the end of chromosome 5A in the two genome assemblies.

:::

We can select the region in the IWGSC RefSeq v2.1 Chr5A axis around the QTL and navigate to the 'Features' tab in the right pan to examine more information about the QTL (directly loaded into Pretzel from the paper). We find this is a QTL from *Joukhadar et al. 2020*.

![The region around the QTL is selected and the Features tab opened, then scrolled to show the reference Joukhadar et al. 2020](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/qtl-details-in-features-tab.gif)

While holding Ctrl, click and hold the mouse on any part of the WAWHT2046xAvocetS axis and drag it to the left of the IWGSC RefSeq v2.1 Chr5A axis so we can see the projection of both maps to the genome assembly at the same time.

![The WAWHT2046xAvocetS axis is dragged to the left of the IWGSC RefSeq v2.1 Chr5A axis](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/drag-axis-to-reorder.gif)

### Define the WAWHT2046 haplotype in the Yr34/Yr48 region

Now we have defined the region of interest - the end of chromosome 5AL - we will load the genotype data for the accession Yr34 was originally discovered in, WAWHT2046, genotyped on the Wheat Barley 40K SNP array by the AGG Strategic Partnership as AGG accession AGG91389WHEA1.

In the 'Explorer' tab, locate the following dataset:

        Triticum aestivum - IWGSC_RefSeq_v2.1 - WAWHT2046 genotype

Only Chr5A has been included for the User Story; load it into the view, then "split" the Chr5A axis by clicking the axis title and then the third button on the right as shown in the screenshot. This opens the axis to display the features that have been loaded within the chromosome. If the diamond indicating the QTL location becomes too big, use the 'QTL: Diamond Size' slider to adjust accordingly.

![The WAWHT2046 genotype dataset is loaded, then the Chr5A axis is split from its title menu and the QTL diamond size adjusted](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/load-wawht2046-and-split-axis.gif)

Click and drag on the IWGSC RefSeq v2.1 Chr5A axis to select it from around 700Mb to the end of the chromosome. In the right panel, select the Genotypes tab. Adjust the width of the right panel so you can see the list of SNPs (this may depend on the resolution of the screen you are using, for example).

![The end of Chr5A is selected, then the Genotypes tab is opened and its panel widened to list the SNPs](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/brush-region-and-view-snps.gif)

The right panel now displays the SNPs within the region we selected, with overlaps between datasets shown by the different colours.

Now load the genotype data for WAWHT2046 by clicking the button indicated in the screenshot, selecting AGG91389WHEA1 in the list, then clicking 'VCF Lookup'. Scroll down to the bottom to see the haplotype at the end of the chromosome. Since WAWHT2046 is the original accession where Yr34 was discovered, we have now defined the Wheat Barley 40K SNP array haplotype corresponding to Yr34.

![Accession AGG91389WHEA1 is selected in the Genotypes dialog and looked up, then its haplotype is shown at the bottom of the table](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/look-up-wawht2046-genotype.gif)

### Compare other AGG accessions against the WAWHT2046 haplotype

In the 'Explorer' tab, locate the following dataset:

        Triticum aestivum - IWGSC_RefSeq_v2.1 - Genotypes - AGG Filled-in Release 1

This dataset includes all the AGG hexaploid wheat genotype data released so far (as of September 2024). Load Chr5A.

![The AGG Filled-in Release 1 genotype dataset is expanded in the Explorer tab and Chr5A loaded](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/load-agg-genotypes.gif)

Now open the Genotype data pop-up menu by clicking the button next to the 'Genotypes' tab, then select the tab marked 'Wheat_CSv2.1_VCF-AGG-imp-r1'. The list includes over 12,000 wheat accessions in the AGG. Here you can select accessions of interest, or select a random set of accessions. Then click 'VCF Lookup' to request and display the data.

![Selecting 281 AGG wheat accessions in the Genotypes pop-up, then clicking VCF Lookup to add them to the genotype table.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/agg-vcf-lookup-of-281-samples.gif)

By clicking on the Ref/Alt columns against each SNP, we can sort the genotypes by their distance from a particular haplotype. Scroll to the end of 5AL and click the Ref/Alt pattern corresponding to WAWHT2046 (AGG91389WHEA1).

![Clicking Ref and Alt cells at the end of chromosome 5A, which turn green, to sort accessions by their distance from the chosen haplotype.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/user-stories/user-story-2/sorting-accessions-by-ref-alt-clicks.gif)

:::note

We have identified two more accessions with the same haplotype at the end of chromosome 5A as WAWHT2046 (AGG91389WHEA1). Note the two markers named Yr34-Yr48-sunKASP109-F and Yr34-Yr48-sunKASP112-F. These are *trait linked markers* included on the Wheat Barley 40K SNP array based on SNPs reported in *Qureshi et al. 2018*. The Yr34-Yr48-sunKASP112-F is monomorphic and from this we can conclude it did not translate to a SNP marker for some reason. The other marker Yr34-Yr48-sunKASP109-F is polymorphic and from the final image below, we can see the AGG accessions matching the WAWHT2046 (AGG91389WHEA1) haplotype carry the alternate allele for this marker. However, we also find two accessions that carry the alternate allele but which have a different allele for the last two markers in the chromosome, AVRIG28079 and AVRIG28078.

:::

![Genotype table for the end of wheat chromosome 5A, with the haplotype alleles marked green and the closest matching accessions listed first.](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/shared/yr34-yr48-haplotype-matches-chr5a.png)
