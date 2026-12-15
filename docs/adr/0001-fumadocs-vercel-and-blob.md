# 1. Fumadocs, Vercel and Vercel Blob

## Status

Accepted, 2026-12-10

## Context

The site was built with Material for MkDocs. That project announced in November 2025 that it was in maintenance mode, and its promised critical fixes ended on 5 November 2026. The team prefers JavaScript.

The people who write the pages are scientists. They know Markdown but aren't developers.

The Pretzel app's help icons link to particular pages and headings, so those links have to keep working.

## Decision

- **Build the site with Fumadocs** (React and Next.js). The owner knows these, and they fit Vercel.
- **Host it on Vercel**, on the organisation's paid Plantinformatics team. Each pull request gets a preview, and merging to `main` publishes the site.
- **Keep images and downloads in a public Vercel Blob store.** Pages first used the full Blob URL, and now use [a permanent name](0003-media-list-in-blob.md). All media is in one place that the organisation owns, with meaningful names.

## Alternatives considered

| Choice | Alternative | Notes |
| --- | --- | --- |
| Site builder | Starlight | Markdown first and not tied to a framework. This was the assistant's original recommendation. |
| | VitePress | Uses Vue. |
| | Docusaurus | Heavier, and treats `.md` files as MDX by default. |
| | Zensical | The successor to MkDocs, in Python and Rust. The least work to migrate to. |
| Hosting | The existing nginx server | Vercel was chosen for its previews and automatic publishing. |
| Media | GitHub attachments, S3 and a personal GitHub repository, as before | Files were spread across several places. |

## Consequences

- Writers edit pages in the browser. Pages were first a mix of `.md` and `.mdx`, but [are now all `.mdx`](0002-mdx-pages.md).
- Writers first needed help from someone with Vercel access to publish a new image. They can now upload from the page builder, which has a shared password (`UPLOAD_PASSWORD`). [A list in Blob](0003-media-list-in-blob.md) lets everyone find those files.
- Pages don't contain Blob URLs, so leaving Vercel would mean moving the files and changing the addresses in the list. A few components do contain them.
- Heading links deliberately follow the same rule as Python-Markdown, which MkDocs used, so that old links keep working.
- Only block callouts (`:::note`) are parsed. Text such as `A:T` is left alone.
