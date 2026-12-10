---
title: Using the API
---

You can use the Genolink API to search passport data and get genotypes from your own scripts.

## Before you start

- **Address:** every endpoint starts with `https://genolink.plantinformatics.io/api`.
- **Format:** send and receive JSON. Most endpoints use `POST`, with the header `Content-Type: application/json`.
- **Access:** you don't need an API key. For genotypes, you [start a Gigwa session](genotype-data.md#1-start-a-gigwa-session) first.
- **Data:** passport data comes from Genesys. Follow its terms, and acknowledge it when you use the data.

## Make your first request

This gets the passport data for one accession:

```bash
curl https://genolink.plantinformatics.io/api/genesys/accession/query \
  -H 'Content-Type: application/json' \
  -d '{"accessionNumbers": ["AGG 240 WHEA"]}'
```

## Endpoints

| Endpoint | What it does |
| --- | --- |
| [`POST /genesys/accession/query`](passport-data.md#search-for-accessions) | Searches passport data |
| [`GET /genesys/passportFilter/possibleValues`](passport-data.md#filters) | Lists the values you can filter by |
| [`POST /genesys/genotype-ids`](passport-data.md#get-genotype-ids) | Gets the genotype IDs of accessions |
| [`POST /gigwa/generateGigwaToken`](genotype-data.md#1-start-a-gigwa-session) | Starts a Gigwa session |
| [`POST /gigwa/searchSamplesInDatasets`](genotype-data.md#2-find-the-samples-and-datasets) | Finds which datasets have genotypes for your accessions |
| [`POST /gigwa/brapi/v2/search/allelematrix`](genotype-data.md#3-get-the-genotypes) | Gets genotypes |
| [`POST /gigwa/exportData`](genotype-data.md#download-a-vcf-file) | Downloads genotypes as VCF |

The Gigwa addresses containing `brapi/v2` follow [BrAPI](https://brapi.org/), a standard for plant breeding data.

## Errors

| Status | What it means | What to do |
| --- | --- | --- |
| `400` | Something is missing or wrong in your request | Read the message in the response |
| `403` | The Gigwa server isn't approved, or your login was refused | Check `selectedGigwaServer` and your login |
| `404` | There is no such endpoint | Check the address |
| `500` | The request failed. For Gigwa, your session may be missing or have expired. | Start a new Gigwa session, then try again |
| `503` | Too many exports are running | Wait a few seconds, then try again |
| `504` | The export took too long | Export a smaller region or fewer accessions |
