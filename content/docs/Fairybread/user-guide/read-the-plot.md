---
title: Read the plot
---

Fairybread's plot comes from a principal component analysis (PCA). You don't need to know PCA to use it.

## What PCA does

A genotype can have results for thousands of markers, which is too many to compare by eye. PCA looks for the main patterns in those results and gives each genotype a score for each pattern. The patterns are called **principal components**, or **PCs**. PC1 is the biggest pattern, PC2 is the next biggest, and so on.

The plot uses PC1 across and PC2 up.

## What each dot means

Each dot, or data point, has its own **genotype ID**. An accession that was genotyped more than once has several genotype IDs, so it has several dots.

- **Close together:** usually have similar genotypes.
- **Far apart:** are genetically different in at least one of the two patterns you're looking at.

Colours don't come from the PCA. They show [passport data](explore-the-plot.md#colour-the-plot), such as region.

## What the percentages mean

Each axis shows how much of the variation between genotypes it captures. For example, if PC1 is 5.6% and PC2 is 5.3%, the plot shows 10.9% of the variation. The other 89.1% is in patterns you can't see.

So two dots can be close on the plot and still differ in other ways. To check, [look at other PCs](plot-settings.md#choose-which-pcs-to-plot).

## Before you draw conclusions

- **Closeness doesn't prove shared ancestry.** Use it as a starting point, then check pedigrees or other evidence.
- **Closeness doesn't mean the same traits.** The plot doesn't show things like yield or disease resistance.
- **The numbers on the axes have no unit.** Whether a score is positive or negative doesn't mean good or bad.
- **You can't compare positions between crops or subsets.** Each one has its own PCA.
