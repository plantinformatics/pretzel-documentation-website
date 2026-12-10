---
title: "Genolink User Guide"
---

## Introduction to Genolink

Genolink is middleware designed to seamlessly connect passport data from [Genesys-PGR](https://www.genesys-pgr.org/) with genotype data in databases such as [Gigwa](https://gigwa.plantinformatics.io/gigwa/), enabling easy search, filtering, and retrieval of relevant genebank accessions.

Genolink is developed by the AGG Strategic Partnership in collaboration with The Crop Trust. You can access Genolink and contribute to its development by visiting the official GitHub repository:  
[Genolink GitHub Repository](https://github.com/plantinformatics/genolink)

The application has two main tabs:

- **Passport Data** is used to find accessions, review passport metadata, and select accessions for genotype analysis.
- **Genotype Data** is used to locate datasets containing the selected accessions, filter variants, inspect genotypes, and export VCF data.

The top of the page also includes a **View** control for choosing the passport metadata columns displayed in the results table and a **Help** button that opens this guide in a new browser tab.

Passport data is supplied by Genesys-PGR. Follow the Genesys terms and conditions and acknowledge Genesys when using data obtained through Genolink.

## Searching Genolink

Genolink provides the following search options that can be combined to refine searches and ensure only relevant accessions are retrieved.

![Genolink Passport Data tab with the Filter Mode dropdown open, listing Passport Filter, Accession Filter and GenotypeId Filter](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/filter-mode-dropdown.png)  
_Figure 1: Genolink main interface_

### Applying Genesys-PGR filters

Refine your search by passport descriptors (alias/name, date of collection, crop, taxonomy, institute, country of origin, biological status, storage type, and other descriptors). Open a filter section, select one or more values, and apply the filter. Compatible filters are combined to narrow the results.

![Genolink passport filters with wheat ticked under Crops, and the results table showing only matching wheat accessions](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/passport-filters-wheat-crop.png)  
_Figure 2: Passport Data Filter_

### Advanced Name/Alias search

To search accession names and other names associated with an accession without matching unrelated fields such as pedigree, open **Advanced Name/Alias search**. Genesys stores these names in the accession's aliases, so this search checks every alias attached to the record.

Choose one of the following search options:

- **Exact match** requires the complete alias to match the entered value.
- **Starts with** matches aliases that begin with the entered value.
- **Contains** matches the entered value anywhere in an alias; broad searches may take longer.

Enter a value in only one option. After a value is entered, the other two options are disabled until the active value is cleared. Do not add quotation marks to an advanced name/alias search.

![Advanced Name/Alias search with chinese spring in the Exact match box, and red arrows to the Accession Name and Aliases columns](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/advanced-name-alias-exact-match.png)  
_Figure 3: Example results for query <code>chinese spring</code>_

### Wild Text Search

The wild text search allows you to query across multiple fields of the passport data.  
You can:

- Use **double quotes** for exact phrases (e.g., `"leaf"`)
- Use the **OR operator** (`|`) for multiple terms (e.g., `leaf | pea`)
- Use **asterisks** for prefix searches (e.g., `leaf*`)
- Use **parentheses** for grouping

The example below shows a query for `leaf | pea`. The search returns records that match either term across different fields, such as accession name, aliases, or crop name.

![Text search for leaf | pea, with matches to either word outlined in the name, pedigree, alias and crop columns](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/wild-text-search-leaf-or-pea.png)  
_Figure 4: Example results for query <code>leaf | pea</code>_

### Accession Number Search

Enter one or multiple accession numbers directly.

![Accession Filter mode with three comma-separated accession numbers entered and the three matching records in the table](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/accession-numbers-typed-search.png)  
_Figure 5: Accession number search using direct input_

Enter multiple accession numbers by uploading a text file.
Once uploaded, click Browse.

![Accession Filter mode with a red arrow to the Choose File button for uploading a list of accession numbers](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/accession-file-choose-button.png)  
_Figure 6: Accession number search using file upload_

Please upload a text file with your list of accessions, with each accession entered on a separate line. Uploaded values may also be separated by commas, tabs, semicolons, or vertical bars.

After the upload, select **Apply Filter** to apply the accession number filter.

![Accession numbers loaded from an uploaded text file and applied as a filter, returning 88 accessions](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/accession-file-filter-results.png)  
_Figure 7: Search results after uploading accession list_

> **Note:** Your file must be a plain text file (.txt).

### GenotypeID Search

The GenotypeID filter works the same way as the **Accession Number Search** (direct input or file upload).  
Please refer to the **Accession Number Search** section for detailed steps and examples.

The only difference is that, in the text file, you must provide a list of **GenotypeIDs** instead of accession numbers. Genolink maps the supplied genotype IDs to accessions and retrieves their passport records. Depending on the deployment configuration, mappings may come from the Genolink database, Genesys, or a combination of both sources.

### Filtering for Genotyped Accessions

The **Check for genotype** checkbox is available only in **Passport Filter** mode. Enable it to restrict the results to accessions that have genotype mappings.

1. Select **Passport Filter** from filter-type dropdown.
2. In the **Crops** section, tick the box for your crop of interest (e.g., **barley**).
3. Select the **Check for genotype** checkbox.
4. Select **Apply Filter**.

When the checkbox is not selected, the results can include both genotyped and non-genotyped accessions. The checkbox is unavailable while text is entered in the wild text search box.

![Check for genotype box ticked and outlined in red, with every row in the results showing a GenotypeID](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/check-for-genotype-filter.png)  
_Figure 8: Filtering results using the "Check for genotype" checkbox_

Finally, to download the full passport data for these filtered results, click on **Export All Passport Data**. This will export all passport data for the genotyped accessions matching your crop filter.

![Filtered results with the Export All Passport Data button outlined in red below the table](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/export-filtered-passport-data-button.png)  
_Figure 9: Export All Passport Data_

### Managing Active Filters

Applied criteria appear under **Active Filters**. Select the red remove icon beside an individual filter to remove it, or choose **Reset Filter** to clear the current search and restore the default filter state.

The **Total Accessions** value reports how many records match the current search. The table initially loads a portion of those records; use **More Results** below the table to load additional pages.

![Red outlines around the Total Accessions count, Apply and Reset Filter buttons, Active Filters list and More Results button](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/active-filters-and-total-accessions.png)  
_Figure 10: Active filters, total accessions, and reset control_

## Controlling the Passport Table View

Choose **View** at the top of the page to open **Select Metadata Columns to display**. In this window, you can:

- select or clear individual metadata fields;
- use **Select all** to restore all available columns;
- use **Clear** to clear the draft selection;
- choose **Cancel** to discard changes; or
- choose **Save & Refresh** to save the selection and refresh the passport results.

If no columns are selected when the view is saved, Genolink restores the default set of all columns. The saved choice is retained in the browser for future visits.

Available columns include passport descriptors such as institute, accession, taxonomy, crop, provenance, dates, and DOI, as well as Genolink-enriched fields such as genotype status, Genotype ID, dataset DOI, region, and sub-region.

![Dialog for choosing which metadata columns to display, with red arrows to the View menu and the Save & Refresh button](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/metadata-column-selection-dialog.png)  
_Figure 11: View modal for selecting passport metadata columns_

Changing the table view does not control which fields are exported. Export fields are selected separately when starting a passport export.

## Exporting Passport Data

Choose **Export All Passport Data** below the passport table. The **Select Fields to Export** window opens before the download starts.

1. Select each field that should appear in the TSV file, or enable **Select All Fields**.
2. Choose **Download** to export all records matching the current filters.
3. Choose **Close** to cancel.

**Accession Number** is always included. Country information needed by the export is handled automatically. The export selection is independent of the columns currently visible in the passport table.

The download covers the complete filtered result, not only the rows currently loaded or selected on screen. Large exports can take time; a loading indicator replaces the export button while Genolink fetches and prepares the data.

![Select Fields to Export dialog with several fields ticked, opened from the Export All Passport Data button](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/passport-export-field-selection.png)  
_Figure 12: Select Fields to Export modal for passport TSV data_

The downloaded file is named `filtered_data_selected_fields.tsv`.

## Requesting Genotype Data

To request genotype data for your filtered accession records:

1. **Select accessions** from the table by checking the boxes in the first column.
2. Once selected, open **Genotype Data**
   ![First five accessions ticked in the passport table, with red arrows to the checkboxes and the Genotype Data tab](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/accessions-selected-for-genotype-data.png)  
   _Figure 13: Selecting accessions and identifying genotype data availability_

3. After opening the **Genotype Data** tab, Genolink automatically lists the Gigwa servers associated with the selected samples. A server is listed when its details are recorded for those samples in either the Genolink internal database or the Genesys database.
   ![Genotype Data tab with a Lookup Data button and a red outline around the Gigwa server found, gigwa.plantinformatics.io](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/gigwa-server-found.png)
   _Figure 14: Gigwa servers automatically identified for the selected samples_

4. By default, all listed Gigwa servers are treated as public, so no username or password is required. An administrator can enable the credential setting to provide additional security when accessing Gigwa data. When this setting is enabled, a **Public/Private** selection is displayed for every listed server:
   - Select **Public** to access the server in the same way as the default public mode, without credentials.
   - Select **Private** to display the username and password fields and enter the credentials for that server.

   Access mode and credentials are configured separately for each listed Gigwa server.

5. After server access is established, a summary will be shown.  
   • It shows how many of the selected accessions are registered in the **Genesys**.  
   • It also indicates how many of the selected accessions have genotype data in the **Gigwa server**.  
   • The summary lists the **Gigwa datasets** that contain genotype data for those accessions.  
   ![Search Summary outlined in red, stating that all five accessions have genotypes in Gigwa, beside a table of available datasets](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/genotype-search-summary.png)  
   _Figure 15: Summary showing genotype data availability in Genesys and Gigwa_

   Choose **Copy Sample-Names** to copy the discovered sample names to the clipboard. When available, a source table also shows accession, DOI, Genotype ID, and the studies containing each sample. Study headings link to the corresponding Gigwa project.

6. Select one dataset for each listed Gigwa server. A dataset must be selected for every server that will participate in the search. After selecting the datasets, you can further refine the genotype data search in two ways:

   ![Select Dataset section outlined in red, with one of two barley datasets chosen for the Gigwa server](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/gigwa-dataset-selection.png)  
   _Figure 16: Dataset selection grouped by Gigwa server_

### Genotype Data Based on Genomic Region

- Filter results by specific **chromosomes**
- Define **genomic positions** (start–end ranges)

![PositionRange filter type selected, showing boxes for start and end position and a chromosome dropdown](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/position-range-filter.png)  
_Figure 17: Refining genotype data search using chromosome and position filters_

### Genotype Data Based on Marker Names

- Filter results using **Variant IDs** that correspond to specific genomic regions.
- Enter multiple Variant IDs separated by commas.

![VariantIDs filter type selected, showing a box for entering variants separated by commas](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/variant-ids-filter.png)  
_Figure 18: Refining genotype data search using Variant IDs_

Only one of the genomic-region and Variant-ID filters is active at a time. Switching filter type clears values belonging to the other type.

### All Markers

If you do not apply any of the above filters (chromosome, position, or variant ID), Genolink will return genotype results for **all chromosomes and all positions**.

> **Note:** This may generate very large result sets and could affect performance.

After configuring your filters (or leaving them empty), click **Search Genotype** to retrieve the results.  
You can perform multiple genotype searches on the same selected accessions by simply adjusting filters and clicking **Search Genotype** again. The **Reset** button is only used when you want to choose a new set of accessions from the Passport-Data tab before running a new genotype search.

![Colour-coded genotype results table for five accessions, with the page navigation buttons below it outlined in red](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/genotype-results-page-buttons.png)  
_Figure 19: Example of genotype search results_

Gigwa results from participating servers are displayed in a combined table. The fixed columns identify each variant:

- `CHROM`: chromosome or reference name;
- `POS`: genomic position;
- `ID`: variant identifier;
- `REF`: reference allele; and
- `ALT`: alternate allele.

The remaining columns contain genotype values for the discovered samples. Select a variant column heading to sort the current results in ascending or descending order where sorting is enabled. Use **First**, **Prev**, the page-number buttons, **Next**, and **Last** to move through result pages.

### Exporting to VCF

After retrieving your genotype results, you can select the **server** from which you want to export the data.  
Once the server is chosen, click the **Export VCF** button to download the genotype data as a **VCF file**.

VCF export is performed for one server at a time because each server may contain a different dataset or set of samples. Repeat the export for another server when required. The export uses the selected dataset, samples, and active variant or position filter.

![Server dropdown and Export VCF button outlined in red below the genotype results table](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/export-vcf-button.png)  
_Figure 20: Exporting genotype data in VCF format_

## Troubleshooting

- **No passport records appear:** remove restrictive active filters, check identifiers for typing errors, or choose **Reset Filter** and try again.
- **The genotype tab finds no server:** confirm that accessions were selected in the passport table and that those accessions have completed genotype mappings with server information.
- **An accession has no genotype data:** a passport record can exist without a completed sample mapping or without the sample being present in the selected genomic platform.
- **Private Gigwa login fails:** verify the username and password for the specific server. Credentials for one server do not automatically apply to another.
- **A dataset cannot be searched:** make sure one dataset is selected for every participating server.
- **A position search returns no variants:** verify the chromosome, coordinate range, and selected dataset.
- **An export takes time:** passport exports retrieve the complete filtered result, and VCF exports may require the genomic server to prepare the file. Keep the page open while the loading indicator is displayed.
- **The application reports a Genesys error:** check the network connection and use the displayed refresh option to try loading the source data again.
