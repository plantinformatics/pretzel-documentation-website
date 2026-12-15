# 3. Keep the list of images and downloads in Blob

## Status

Accepted, 2026-12-15

## Context

The page builder lets people search the site's images and downloads. The list was a file in this repository, so a file uploaded from the page builder couldn't be found until a developer added it and the site was deployed.

A few people write pages, and they rarely upload at the same moment.

## Decision

**Keep the list in our public Blob store, as numbered JSON files** such as `registry/000042.json`.

- The highest number is the current list. A numbered file is never changed, so a cached copy is never wrong.
- To save, write the next number without allowing overwrites. If someone else took that number first, load their list, make the change again and retry.
- Each file has a permanent name, such as `search-tab/search-results`, and one or more versions. It can have an expiry date.
- `/api/media/` gives the current list, without caching. Previews and the live site share it.
- Pages use names, such as `media:search-tab/search-results`, and never addresses. Each build looks up the current address and size, so readers don't depend on the list.
- To replace a file, put the new one at a new address and add it as the last version of the same name, then rebuild the site with a deploy hook. The old file isn't overwritten, because browsers keep copies for 30 days. Its type can change, but an image stays an image, as pages show images and link to files.
- To put back an earlier version, move it to the end of that name's versions, in a new list. We don't go back to an old list, as that would lose changes to other files. Every version is kept, so this can be undone too.
- The order of the versions only says which is current. The page builder gets their dates from the store, so the list doesn't need them.
- The store is public, so the list never contains people's names.

## Alternatives considered

| Alternative | Notes |
| --- | --- |
| A file in this repository | Needs a commit and a deploy for each upload. |
| One JSON file that's overwritten | Browsers and the CDN could show an old copy, and an earlier list couldn't be recovered. |
| Postgres | Another service to pay for and look after, for about 200 files. |

We would move to Postgres if we needed to know who changed a file, or had many people editing at once.

## Consequences

- Nothing new to set up: it uses the Blob store and token we already have.
- Every save keeps a full copy of the list. These are small, and show what changed.
- Finding the current list means listing the numbered files, which needs the store's token. Everything else should read `/api/media/`.
- A build can't finish if a page uses names and the list can't be loaded. Builds without the token, such as the checks on GitHub, read it from the live site.
- Turbopack's cache is off for builds, as it would keep old addresses in pages that haven't changed.
- A page with an address from our store is refused, as its image's size wouldn't be known. The message gives the name to use.
- Without a numbered file, loading the list is an error. An empty list would break every page, and saving it would lose every name.
