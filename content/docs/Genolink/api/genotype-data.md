---
title: Get genotypes
---

Getting genotypes takes three requests:

1. Start a Gigwa session.
2. Find which samples and datasets have genotypes for your accessions.
3. Get the genotypes.

You can also copy [the whole thing as a Python script](#example-script).

## 1. Start a Gigwa session

```http
POST https://genolink.plantinformatics.io/api/gigwa/generateGigwaToken
```

```json title="Request body"
{
  "selectedGigwaServer": "https://gigwa.plantinformatics.io"
}
```

```json title="Response"
{
  "gigwaSessionId": "fe9b59cc-34aa-43b7-b1e7-0d92cd414782"
}
```

Send `gigwaSessionId` and `selectedGigwaServer` with every request below. A session lasts four hours.

If your data is private, add your Gigwa `username` and `password` to the request.

## 2. Find the samples and datasets

```http
POST https://genolink.plantinformatics.io/api/gigwa/searchSamplesInDatasets
```

You can send up to 1,000 accession numbers at a time.

```json title="Request body"
{
  "selectedGigwaServer": "https://gigwa.plantinformatics.io",
  "gigwaSessionId": "fe9b59cc-34aa-43b7-b1e7-0d92cd414782",
  "accessions": ["AGG 422086 BARL"]
}
```

Each item in `combinedResult` is one accession in one dataset:

```json title="Response, shortened"
{
  "combinedResult": [
    {
      "accessionNumber": "AGG 422086 BARL",
      "callSetDbId": "AGG_BARLEY§23696",
      "variantSetDbIds": ["AGG_BARLEY§1§260430_AGG-Barley_MorexV3_Raw_phased_anchored_unique"],
      "germplasmDbId": "AGG_BARLEY§AGG422086BARL2-B00005-8-88",
      "studyDbId": "AGG_BARLEY§1",
      "studyName": "Barley_Raw"
    }
  ]
}
```

- `callSetDbId` is the sample.
- `variantSetDbIds` is the dataset.
- `studyName` is the dataset's name. An accession is often in several, so choose the one you want.

:::warning[Look these up each time]
The IDs change when a dataset is updated. Old ones give you empty results instead of an error.
:::

## 3. Get the genotypes

```http
POST https://genolink.plantinformatics.io/api/gigwa/brapi/v2/search/allelematrix
```

Use the IDs from step 2:

```json title="Request body"
{
  "selectedGigwaServer": "https://gigwa.plantinformatics.io",
  "gigwaSessionId": "fe9b59cc-34aa-43b7-b1e7-0d92cd414782",
  "callSetDbIds": ["AGG_BARLEY§23696", "AGG_BARLEY§23698"],
  "variantSetDbIds": ["AGG_BARLEY§1§260430_AGG-Barley_MorexV3_Raw_phased_anchored_unique"],
  "positionRanges": ["chr2H:1-200000"],
  "pagination": [
    { "dimension": "VARIANTS", "page": 0, "pageSize": 1000 },
    { "dimension": "CALLSETS", "page": 0, "pageSize": 1000 }
  ]
}
```

```json title="Response, shortened"
{
  "result": {
    "callSetDbIds": ["AGG_BARLEY§23696", "AGG_BARLEY§23698"],
    "variantDbIds": ["AGG_BARLEY§AVRIG01436"],
    "dataMatrices": [{ "dataMatrix": [["0", "0"]] }],
    "pagination": [
      { "dimension": "VARIANTS", "page": 0, "pageSize": 1000, "totalCount": 1, "totalPages": 1 },
      { "dimension": "CALLSETS", "page": 0, "pageSize": 1000, "totalCount": 2, "totalPages": 1 }
    ]
  }
}
```

In `dataMatrix`, each row is a marker in `variantDbIds`, and each column is a sample in `callSetDbIds`, in the same order.

| Genotype | What it means |
| --- | --- |
| `0` | Both copies are the reference allele |
| `1` | Both copies are the alternate allele |
| `0/1` or `0\|1` | One of each |
| `.` | Missing |

### Choose the markers

| Filter | Example |
| --- | --- |
| Region | `"positionRanges": ["chr2H:1-200000"]` |
| Marker names | `"variantDbIds": ["AGG_BARLEY§AVRIG01436"]` |

A marker's ID is the part of `callSetDbId` before the `§`, then `§`, then the marker's name. Without a filter, you get every marker.

### Get more pages

The first page is `0`. Set `page` for `VARIANTS` to `1`, `2` and so on. The last page is one less than `totalPages`. The two page sizes multiplied together can't be more than 1,000,000.

## Download a VCF file

```http
POST https://genolink.plantinformatics.io/api/gigwa/exportData
```

In `selectedCallSetDetails`, put the items you want from `combinedResult` in step 2. Choose items from one dataset.

```json title="Request body"
{
  "selectedGigwaServer": "https://gigwa.plantinformatics.io",
  "gigwaSessionId": "fe9b59cc-34aa-43b7-b1e7-0d92cd414782",
  "selectedCallSetDetails": [
    {
      "studyDbId": "AGG_BARLEY§1",
      "germplasmDbId": "AGG_BARLEY§AGG422086BARL2-B00005-8-88"
    }
  ],
  "linkagegroups": "chr2H",
  "start": 1,
  "end": 200000
}
```

The response is a ZIP file with the VCF inside. Leave out `linkagegroups`, `start` and `end` to export every marker.

Large exports can take several minutes. An export that takes more than 10 minutes stops with an error.

## Example script

This prints a table of the genotypes of two accessions in part of barley chromosome 2H. It needs Python 3 and the [Requests](https://requests.readthedocs.io/) library.

```python title="genotypes.py"
import requests

API = "https://genolink.plantinformatics.io/api"
SERVER = {"selectedGigwaServer": "https://gigwa.plantinformatics.io"}

ACCESSIONS = ["AGG 422086 BARL", "AGG 422088 BARL"]
DATASET = "Barley_Raw"
REGION = "chr2H:1-1000000"


def post(path, body):
    response = requests.post(API + path, json={**SERVER, **body}, timeout=120)
    if not response.ok:
        raise SystemExit(f"{path} failed: {response.text}")
    return response.json()


# 1. start a Gigwa session
session = post("/gigwa/generateGigwaToken", {})

# 2. find the samples, and keep the ones in our dataset
found = post("/gigwa/searchSamplesInDatasets", {**session, "accessions": ACCESSIONS})
samples = {
    item["callSetDbId"]: item
    for item in found["combinedResult"]
    if item["studyName"] == DATASET
}
if not samples:
    raise SystemExit(f"None of the accessions are in {DATASET}")

# 3. get the genotypes, one page at a time
page = 0
while True:
    result = post("/gigwa/brapi/v2/search/allelematrix", {
        **session,
        "callSetDbIds": list(samples),
        "variantSetDbIds": next(iter(samples.values()))["variantSetDbIds"],
        "positionRanges": [REGION],
        "pagination": [
            {"dimension": "VARIANTS", "page": page, "pageSize": 1000},
            {"dimension": "CALLSETS", "page": 0, "pageSize": 1000},
        ],
    })["result"]

    if not result["dataMatrices"]:
        raise SystemExit("No markers found")
    if page == 0:
        names = [samples[id]["accessionNumber"] for id in result["callSetDbIds"]]
        print("marker", *names, sep="\t")
    for marker, genotypes in zip(result["variantDbIds"], result["dataMatrices"][0]["dataMatrix"]):
        print(marker.split("§")[1], *genotypes, sep="\t")

    page += 1
    if page >= result["pagination"][0]["totalPages"]:
        break
```
