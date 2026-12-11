---
title: Get passport data
---

Passport data describes an accession, such as its name, crop and country of origin.

## Search for accessions

```http
POST https://genolink.plantinformatics.io/api/genesys/accession/query
```

This finds Australian Grains Genebank barley from Ethiopia that has been genotyped:

```bash
curl 'https://genolink.plantinformatics.io/api/genesys/accession/query?l=2&select=accessionNumber,accessionName,doi' \
  -H 'Content-Type: application/json' \
  -d '{
    "crop": ["barley"],
    "institute": {"code": ["AUS165"]},
    "countryOfOrigin": {"code3": ["ETH"]},
    "genotyped": true
  }'
```

The accessions are in `content`:

```json title="Response, shortened"
{
  "content": [
    {
      "accessionNumber": "AGG 400218 BARL",
      "accessionName": "ABYSSINIAN 21",
      "doi": "10.18730/1EAHJM"
    },
    {
      "accessionNumber": "AGG 400210 BARL",
      "accessionName": "ABYSSINIA",
      "doi": "10.18730/1EAHAC"
    }
  ],
  "totalElements": 892,
  "totalPages": 446,
  "last": false
}
```

### Filters

Put these in the body of the request. Accessions must match all of them.

| Filter | Example | What it matches |
| --- | --- | --- |
| `accessionNumbers` | `["AGG 1 WHEA", "AGG 480 WHEA"]` | Accession numbers |
| `genotypeIds` | `["AGG240WHEA2-B00003-1-09"]` | Genotype IDs |
| `crop` | `["wheat"]` | Crops |
| `institute` | `{"code": ["AUS165"]}` | Genebanks. `AUS165` is the Australian Grains Genebank. |
| `countryOfOrigin` | `{"code3": ["AUS", "USA"]}` | Countries, as three-letter codes |
| `taxonomy` | `{"genus": ["Hordeum"]}` | Genus |
| `sampStat` | `["300"]` | [Biological status](#biological-status) |
| `genotyped` | `true` | Whether it has been genotyped |
| `_text` | `"funo"` | Text anywhere in the passport data |

If you use both `accessionNumbers` and `genotypeIds`, you get the accessions from either list.

To see the values you can use, open [`/genesys/passportFilter/possibleValues`](https://genolink.plantinformatics.io/api/genesys/passportFilter/possibleValues).

### Pages and fields

Add these to the address, after a `?`:

| Option | Example | What it does |
| --- | --- | --- |
| `l` | `l=100` | Sets how many accessions are on each page |
| `p` | `p=1` | Chooses the page. The first page is `0`. |
| `select` | `select=accessionNumber,doi` | Chooses which fields you get |

Keep asking for the next page until `last` is `true`.

Useful fields include `accessionNumber`, `accessionName`, `cropName`, `doi`, `instituteCode`, `countryOfOrigin.name`, `taxonomy.taxonName`, `sampStat`, `acquisitionDate` and `aliases`.

### Biological status

You filter by the code, but the response gives you the name.

| Code | Name |
| --- | --- |
| `100` | Wild |
| `200` | Weedy |
| `300` | Traditional cultivar/Landrace |
| `400` | Breeding/Research Material |
| `500` | Advanced/improved cultivar |
| `600` | GMO |
| `999` | Other |

Some of these have more specific codes, such as `414` for an inbred line.

## Get genotype IDs

A genotype ID identifies the sample that was genotyped for an accession.

```http
POST https://genolink.plantinformatics.io/api/genesys/genotype-ids
```

```bash
curl https://genolink.plantinformatics.io/api/genesys/genotype-ids \
  -H 'Content-Type: application/json' \
  -d '{"accessionNumbers": ["AGG 240 WHEA"]}'
```

```json title="Response"
{
  "Samples": [
    {
      "Accession": "AGG 240 WHEA",
      "Sample": "AGG240WHEA2-B00003-1-09",
      "Status": "Completed",
      "doi": "10.18730/1FDQB7",
      "serverUrl": "https://gigwa.plantinformatics.io/gigwa",
      "source": "genesys"
    }
  ],
  "totalRequestedAccessions": 1,
  "totalMappedAccessions": 1,
  "source": "genesys"
}
```

`Sample` is the genotype ID, and `serverUrl` is the Gigwa server that has the genotypes. You get at most 500 genotype IDs, so send long lists in batches.
