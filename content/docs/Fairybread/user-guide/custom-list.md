---
title: Find your own genotypes
---

If you have a list of genotype IDs, use **Custom List** to see where they are on the plot.

## Before you start

You need genotype IDs, such as `AGG1WHEA1-B00014-1-89`. Accession names and numbers won't work. If that's what you have, find the genotype IDs by [filtering](search-and-filter.md), or [using Genolink](../../Genolink/user-guide/search-accessions.md).

## Make a list

1. Open **Custom List** from the left.
2. Choose your crop. This goes back to **All Accessions**, so if you want another subset, choose it next.
3. When it has loaded, paste your genotype IDs. Put one on each line, or separate them with commas or tabs.
4. Choose **Parse**.

**Matched** lists what was found. **Unmatched** lists what wasn't.

![Custom List with four genotype IDs matched in wheat, and listed on the right](https://kyn4xxfhnpebbs3t.public.blob.vercel-storage.com/images/fairybread/user-guide/custom-list-matches.png)

Parsing again replaces your list. Your list is saved in this browser until you choose **Clear** beside it. **Reset** only empties the box.

## See your list on the plot

1. Open **Data Explorer** from the left.
2. Choose **Add Filter**, then **Custom List**.

To focus on your own genotypes, select **Not Match** in the legend to hide the others.

To see everything that isn't in your list, select **is any of** and change it to **is not any of**.

If you change your list later, remove the filter and add it again.

## If some don't match

Check that:

- you chose the right crop and subset
- capitals are the same. `agg1whea1-b00014-1-89` won't match.
- you used the whole genotype ID

Some genotypes aren't in Fairybread. See [Troubleshooting](troubleshooting.md#a-genotype-is-missing).
