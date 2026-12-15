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
- A file can have a date when the store deletes it, and the list has the same date. Uploads from the page builder get 7 days, which the server signs into the upload so that the browser can't change it. `bun run upload` is for developers, so its files are permanent. Builds on Vercel protect the files that the site uses: a preview build keeps them for at least 30 more days, and a live build keeps every version of them for good, even if they're later removed from their page. That way, undoing a change or rolling back still works.
- All versions of a name are kept until the same date, or for good, so that any of them can be put back. A new version of a permanent file is made permanent before it's added to the list. If the name can still be deleted, every version gets the latest date that any of them has.
- A file that's past its date isn't listed, and its name can be used again. The store is checked first, because a build may have kept the file without being able to save that in the list.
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
- A build on Vercel fails if a file it uses is missing or can't be kept. A failed live build leaves the live site as it was. A preview that passes means that its files will last through the review.
- The store can't refuse an expiry for a file that has just become permanent. So a live build marks files as permanent in the list first, and a preview build checks the list again after its change and undoes it if needed. If a preview build is stopped between those two steps, a permanent file could be left with an expiry. The same can happen if replacing a file that can expire, or putting back its earlier version, is stopped partway. The next live build removes it if a page still uses the file.
- Local builds have the live site's token but aren't on Vercel, so they never change files.
