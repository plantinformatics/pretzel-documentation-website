---
title: Get genotype data
---

To request genotype data for your filtered accession records:

1. **Select accessions** from the table by checking the boxes in the first column.
2. Once selected, open **Genotype Data**
   ![First five accessions ticked in the passport table, with red arrows to the checkboxes and the Genotype Data tab](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/accessions-selected-for-genotype-data.png)  
   _Figure 1: Selecting accessions and identifying genotype data availability_

3. After opening the **Genotype Data** tab, Genolink automatically lists the Gigwa servers associated with the selected samples. A server is listed when its details are recorded for those samples in either the Genolink internal database or the Genesys database.
   ![Genotype Data tab with a Lookup Data button and a red outline around the Gigwa server found, gigwa.plantinformatics.io](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/gigwa-server-found.png)
   _Figure 2: Gigwa servers automatically identified for the selected samples_

4. By default, all listed Gigwa servers are treated as public, so no username or password is required. An administrator can enable the credential setting to provide additional security when accessing Gigwa data. When this setting is enabled, a **Public/Private** selection is displayed for every listed server:
   - Select **Public** to access the server in the same way as the default public mode, without credentials.
   - Select **Private** to display the username and password fields and enter the credentials for that server.

   Access mode and credentials are configured separately for each listed Gigwa server.

5. After server access is established, a summary will be shown.  
   • It shows how many of the selected accessions are registered in the **Genesys**.  
   • It also indicates how many of the selected accessions have genotype data in the **Gigwa server**.  
   • The summary lists the **Gigwa datasets** that contain genotype data for those accessions.  
   ![Search Summary outlined in red, stating that all five accessions have genotypes in Gigwa, beside a table of available datasets](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/genotype-search-summary.png)  
   _Figure 3: Summary showing genotype data availability in Genesys and Gigwa_

   Choose **Copy Sample-Names** to copy the discovered sample names to the clipboard. When available, a source table also shows accession, DOI, Genotype ID, and the studies containing each sample. Study headings link to the corresponding Gigwa project.

6. Select one dataset for each listed Gigwa server. A dataset must be selected for every server that will participate in the search. After selecting the datasets, you can further refine the genotype data search in two ways:

   ![Select Dataset section outlined in red, with one of two barley datasets chosen for the Gigwa server](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/gigwa-dataset-selection.png)  
   _Figure 4: Dataset selection grouped by Gigwa server_

## Genotype Data Based on Genomic Region

- Filter results by specific **chromosomes**
- Define **genomic positions** (start–end ranges)

![PositionRange filter type selected, showing boxes for start and end position and a chromosome dropdown](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/position-range-filter.png)  
_Figure 5: Refining genotype data search using chromosome and position filters_

## Genotype Data Based on Marker Names

- Filter results using **Variant IDs** that correspond to specific genomic regions.
- Enter multiple Variant IDs separated by commas.

![VariantIDs filter type selected, showing a box for entering variants separated by commas](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/variant-ids-filter.png)  
_Figure 6: Refining genotype data search using Variant IDs_

Only one of the genomic-region and Variant-ID filters is active at a time. Switching filter type clears values belonging to the other type.

## All Markers

If you do not apply any of the above filters (chromosome, position, or variant ID), Genolink will return genotype results for **all chromosomes and all positions**.

> **Note:** This may generate very large result sets and could affect performance.

After configuring your filters (or leaving them empty), click **Search Genotype** to retrieve the results.  
You can perform multiple genotype searches on the same selected accessions by simply adjusting filters and clicking **Search Genotype** again. The **Reset** button is only used when you want to choose a new set of accessions from the Passport-Data tab before running a new genotype search.

![Colour-coded genotype results table for five accessions, with the page navigation buttons below it outlined in red](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/genotype-results-page-buttons.png)  
_Figure 7: Example of genotype search results_

Gigwa results from participating servers are displayed in a combined table. The fixed columns identify each variant:

- `CHROM`: chromosome or reference name;
- `POS`: genomic position;
- `ID`: variant identifier;
- `REF`: reference allele; and
- `ALT`: alternate allele.

The remaining columns contain genotype values for the discovered samples. Select a variant column heading to sort the current results in ascending or descending order where sorting is enabled. Use **First**, **Prev**, the page-number buttons, **Next**, and **Last** to move through result pages.

## Exporting to VCF

After retrieving your genotype results, you can select the **server** from which you want to export the data.  
Once the server is chosen, click the **Export VCF** button to download the genotype data as a **VCF file**.

VCF export is performed for one server at a time because each server may contain a different dataset or set of samples. Repeat the export for another server when required. The export uses the selected dataset, samples, and active variant or position filter.

![Server dropdown and Export VCF button outlined in red below the genotype results table](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/export-vcf-button.png)  
_Figure 8: Exporting genotype data in VCF format_
