# Plantinformatics documentation website

The source of [docs.plantinformatics.io](https://docs.plantinformatics.io), the documentation for Pretzel, an interactive web application for visualising and analysing genomics data. It covers:

- the core features of Pretzel
- user stories and use cases, such as finding virus-resistant plant genetic resources and analysing wheat yield QTLs
- hosting your own Pretzel for private data
- Genolink
- Fairybread

**Want to change a page?** See the [writing guide](docs/writing-guide.md). You don't need to install anything.

## Run it on your computer

You need [Bun](https://bun.sh) 1.4 or later (run `bun upgrade` if yours is older), and [Node.js](https://nodejs.org) 24, which Next.js runs on.

```bash
bun install
bun run dev
```

Then open <http://localhost:3000>.

## Checks

These run on every pull request. Merging to `main` publishes the site.

| Command | What it checks |
| --- | --- |
| `bun run lint` | Code style and common mistakes |
| `bun run types:check` | TypeScript types |
| `bun run test` | How we handle Markdown, and that the checks below work |
| `bun run check:media` | Images and downloads are used by name, and their names exist |
| `bun run build` | The site builds |
| `bun run check:urls` | Old addresses, old headings and links between pages work. Build first. |

## Files that the site uses

Uploads from the page builder are deleted after 7 days unless something uses them. Files that were in the store before this, and files from `bun run upload`, are permanent. Before each build on Vercel, `scripts/keep-media.mjs` protects the ones that the site uses:

| Build | What happens |
| --- | --- |
| Preview | Files that have an expiry are kept for at least 30 more days. Permanent files aren't changed. |
| Live site | Every version of each file becomes permanent, and stays that way even if it's removed from its page. |
| Your computer, or the checks on GitHub | Nothing changes. |

On Vercel, the build fails if a file is missing or can't be kept, and the live site stays as it was. If the message is about a problem with the store, try the build again.

- **Files used in code:** if you use one outside `content/docs/`, add it to `usedInCode` in `src/media/uses.ts`. A test checks this.
- **Vercel settings:** "Automatically expose System Environment Variables" must stay on, as it's how a build knows it's on Vercel.
- **Pull requests from forks:** Vercel waits for someone on our team to approve the build. Until then nothing protects the files, so they may be deleted during the review and need uploading again. An approved build probably gets our store's token, which can change or delete every file on the live site. **Read all the code in the pull request before you approve it.**

## Where things are

| Path | What it is |
| --- | --- |
| `content/docs/` | The pages. Each folder's `meta.json` sets the menu order. |
| `archive/` | Old pages, kept but not published |
| `redirects.mjs` | Old page addresses and where they go now |
| `src/app/`, `src/components/` | The site's layout and components |
| `content/docs/index.mdx` | The home page, which the page builder can open. Add a `<Task>` when you add a guide. |
| `content/docs/plantinformatics.mdx` | The Plantinformatics home page, at `/plantinformatics/` and, once the domain is moved to Vercel, `plantinformatics.io` (see `hosts.mjs`). It isn't in the sidebar or search. |
| `content/docs/strategic-partnership.mdx` | The AGG Strategic Partnership's page, at `/strategic-partnership/` and `strategic-partnership.plantinformatics.io` (see `hosts.mjs`). It isn't in the sidebar or search. Its blocks, such as `<Crop>` and `<Tool>`, are in `src/components/partnership.tsx`. |
| `src/builder/`, `src/components/builder/` | The [page builder](https://docs.plantinformatics.io/builder/). Its Insert buttons are listed in `src/builder/blocks.ts`. It asks for the password in `UPLOAD_PASSWORD` on Vercel, and stays closed without one. Changing it signs everyone out. `bun run dev` doesn't need it. Replacing an image or file [rebuilds the site](#the-deploy-hook). |
| `src/media/` | The list of images and downloads, with image sizes. The page builder and `bun run upload` add to it. The page builder also searches it, and each build uses it to turn names such as `media:search-tab/search-results` into addresses. It's kept in our Blob store, and anyone can read it at `/api/media/`. Without `BLOB_READ_WRITE_TOKEN`, builds and checks read it from the live site. |
| `src/markdown/` | How Markdown becomes pages: callouts, heading links and images |
| `scripts/`, `test/` | The upload command, checks and tests. `test/previous-site.json` lists the addresses that must keep working. |
| `docs/` | Notes for people working on the site, including [why we chose Fumadocs, Vercel and Blob](docs/adr/0001-fumadocs-vercel-and-blob.md) |

## The deploy hook

When someone replaces an image or file in the page builder, or puts back an earlier version, the live site has to be built again to show it. The page builder starts this by calling a [Vercel deploy hook](https://vercel.com/docs/deploy-hooks), an address that builds `main`. It's kept in `DEPLOY_HOOK_URL` on Vercel, for production and previews. It's a secret, because anyone who has it can start a build.

To make a new one, such as if the old one was shared by mistake:

1. On Vercel, open the project's **Settings**, then **Git**, then **Deploy Hooks**.
2. Create a hook for the `main` branch and copy its address. Revoke the old one.
3. In **Settings**, then **Environment Variables**, save it as `DEPLOY_HOOK_URL`, marked as sensitive, for production and preview.
4. Redeploy the site, so that it uses the new address.

Without it, files can still be replaced or put back, but the page builder says that the site couldn't be updated. The next build shows the change.

## Analytics

The site uses [Vercel Web Analytics](https://vercel.com/docs/analytics), which counts visits without cookies. It also records these events:

| Event | When | What it records |
| --- | --- | --- |
| `Search with no results` | Someone searches and finds nothing | What they searched for, unless it contains an `@` |
| `Page feedback` | Someone answers "Was this page helpful?" | Their answer and the page |
| `Download` | Someone clicks a link to a file | The file |
| `Page not found` | Someone visits an address that doesn't exist | The address and the page they came from |

The events are listed in `src/lib/analytics.ts`. Our Vercel plan allows two properties for each event.

## Known content issues (to fix later)

- `content/docs/Pretzel/Basic-Functions/Upload-tab.mdx`: in the supported datasets table, the `Map|DataName` row lists its data type as "Alignment".
- `content/docs/Pretzel/Basic-Functions/Genotype-tab.mdx`: the "New feature in v3.9.0" callout says "Genotype data can now be viewed in the genotype table"; it should probably say passport data.
- `content/docs/Pretzel/Basic-Functions/View-tab.mdx`: the QTL Controls section has headings with no content.
- `content/docs/Pretzel/Self-Hosting/Quick-setup.mdx`:
    - The setup command creates `docker-compose.prod.yaml`, but the code block is titled `pretzel.compose.prod.yaml`.
    - The sample compose file pins `plantinformaticscollaboration/pretzel:v3.1.0`, while other pages describe v3.9 features.
    - The "Create Data directories" block is not valid syntax (`DATA_DIR= mongodb/db0`, missing space before `#`).
- `content/docs/Pretzel/Self-Hosting/Extended-features.mdx`:
    - Refers to the compose file as `docker-compose.yaml`, which doesn't match Quick setup.
    - The image reference `plantinformaticscollaboration/latest` is not valid; it should be `plantinformaticscollaboration/pretzel:<tag>`.
    - `$logDate` is used in the build command but never defined.
