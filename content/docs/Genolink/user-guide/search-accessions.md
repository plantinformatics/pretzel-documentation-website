---
title: Search for accessions
---

Genolink provides the following search options that can be combined to refine searches and ensure only relevant accessions are retrieved.

![Genolink Passport Data tab with the Filter Mode dropdown open, listing Passport Filter, Accession Filter and GenotypeId Filter](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/filter-mode-dropdown.png)  
_Figure 1: Genolink main interface_

## Applying Genesys-PGR filters

Refine your search by passport descriptors (alias/name, date of collection, crop, taxonomy, institute, country of origin, biological status, storage type, and other descriptors). Open a filter section, select one or more values, and apply the filter. Compatible filters are combined to narrow the results.

![Genolink passport filters with wheat ticked under Crops, and the results table showing only matching wheat accessions](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/passport-filters-wheat-crop.png)  
_Figure 2: Passport Data Filter_

## Advanced Name/Alias search

To search accession names and other names associated with an accession without matching unrelated fields such as pedigree, open **Advanced Name/Alias search**. Genesys stores these names in the accession's aliases, so this search checks every alias attached to the record.

Choose one of the following search options:

- **Exact match** requires the complete alias to match the entered value.
- **Starts with** matches aliases that begin with the entered value.
- **Contains** matches the entered value anywhere in an alias; broad searches may take longer.

Enter a value in only one option. After a value is entered, the other two options are disabled until the active value is cleared. Do not add quotation marks to an advanced name/alias search.

![Advanced Name/Alias search with chinese spring in the Exact match box, and red arrows to the Accession Name and Aliases columns](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/advanced-name-alias-exact-match.png)  
_Figure 3: Example results for query <code>chinese spring</code>_

## Wild Text Search

The wild text search allows you to query across multiple fields of the passport data.  
You can:

- Use **double quotes** for exact phrases (e.g., `"leaf"`)
- Use the **OR operator** (`|`) for multiple terms (e.g., `leaf | pea`)
- Use **asterisks** for prefix searches (e.g., `leaf*`)
- Use **parentheses** for grouping

The example below shows a query for `leaf | pea`. The search returns records that match either term across different fields, such as accession name, aliases, or crop name.

![Text search for leaf | pea, with matches to either word outlined in the name, pedigree, alias and crop columns](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/wild-text-search-leaf-or-pea.png)  
_Figure 4: Example results for query <code>leaf | pea</code>_

## Accession Number Search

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

## GenotypeID Search

The GenotypeID filter works the same way as the **Accession Number Search** (direct input or file upload).  
Please refer to the **Accession Number Search** section for detailed steps and examples.

The only difference is that, in the text file, you must provide a list of **GenotypeIDs** instead of accession numbers. Genolink maps the supplied genotype IDs to accessions and retrieves their passport records. Depending on the deployment configuration, mappings may come from the Genolink database, Genesys, or a combination of both sources.

## Filtering for Genotyped Accessions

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

## Managing Active Filters

Applied criteria appear under **Active Filters**. Select the red remove icon beside an individual filter to remove it, or choose **Reset Filter** to clear the current search and restore the default filter state.

The **Total Accessions** value reports how many records match the current search. The table initially loads a portion of those records; use **More Results** below the table to load additional pages.

![Red outlines around the Total Accessions count, Apply and Reset Filter buttons, Active Filters list and More Results button](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/genolink/user-guide/active-filters-and-total-accessions.png)  
_Figure 10: Active filters, total accessions, and reset control_
