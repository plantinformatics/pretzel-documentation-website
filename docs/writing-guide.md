# Writing guide

You can do everything here in your web browser, with a GitHub account.

## Write or edit a page

The easiest way is the [page builder](https://docs.plantinformatics.io/builder/). It shows how your page will look as you type, and points out mistakes. It asks for a password, which the docs team can give you, and remembers it for 30 days.

To share a link that opens it without asking, add `#password=` and the password to the end: `https://docs.plantinformatics.io/builder/#password=...`. Only send it to people who should have the password.

1. Choose a page to edit, or **New page**.
2. Make your changes. Pages are written in Markdown, and the **Insert** menu adds images, cards, tabs and other blocks for you. It shows a keyboard shortcut for each one.
   To indent, select the lines and press Tab. Shift+Tab moves them back. To leave the text box with the keyboard, press Escape and then Tab.
3. Choose **Publish** and follow the steps to open a pull request on GitHub.

Your draft stays in your browser until you discard it or open another page. Leave any lines with tags such as `<Cards>` as they are, unless you know how they work.

You can also edit a page on GitHub: find it in [`content/docs`](https://github.com/plantinformatics/pretzel-documentation-website/tree/main/content/docs), choose the pencil icon (**Edit this file**), then **Commit changes**.

## Preview and publish

Each pull request gets a **Vercel preview link**. Open it to see your changes on a copy of the site.

To publish, you need one approval and passing checks. Merge the pull request and the live site updates by itself. If a check fails and you aren't sure why, ask in the pull request.

## Where a new page goes

- **Address:** comes from its section and file name. Use hyphens instead of spaces, such as `Marker-search`.
- **Menu:** open `meta.json` in the same folder, and add the file name, without `.mdx`, where you want it. If you skip this, the page appears where the list has `"..."`.
- **Title:** goes at the top of the file. The page builder adds it for you:

  ```md
  ---
  title: Marker search
  ---
  ```

Use `##` for the main headings.

## Callouts

```md
:::note
Genotype data is loaded one chromosome at a time.
:::

:::warning[Before you upload]
Check the column names.
:::
```

You can use `note`, `info`, `tip`, `warning`, `danger` or `success`. The title in square brackets is optional. Don't forget the closing `:::`.

## Code and sample data

Put three backticks before and after. Indenting the lines doesn't work. A language and a title are optional.

````md
```text title="Feature names"
marker_1
marker_2
```
````

## Special characters

The symbols `<`, `{` and `}` have a special meaning. To show one as it is, put a `\` before it, such as `\<`. You don't need to inside code.

To hide a note to other writers, use `{/* a note */}`.

## Links

Link to another page by its file name. To link to a heading, add `#` and the heading in lowercase with hyphens.

```md
[Search tab](Search-tab.mdx)
[Split axis](../Basic-Functions/Axis-Title-menu-layout.mdx#split-axis)
```

## Images and downloads

In the [page builder](https://docs.plantinformatics.io/builder/), choose **Insert**, **Image**, then **Upload**. Give it a name and describe what it shows, for people who can't see it. Anyone can open an uploaded file. Use **Download** to upload other files, such as a PDF.

Every image and file on the site has a permanent name. To use one, put `media:` before its name:

```md
![Search results](media:search-tab/search-results)
[Workshop manual](media:2026-abts/workshop-manual)
```

```mdx
<Card title="Workshop manual" href="media:2026-abts/workshop-manual" />
```

The page builder adds names for you. It also suggests them as you type a link or image, so you can search by typing part of a name. If a name doesn't exist, the page builder and the checks on your pull request show which line it's on.

A name is the only way to use one of our files. An older draft may have a full address from our file store instead. The page builder and the checks show which name to use.

### New uploads are deleted if no pull request uses them

There's no delete button. Instead, a file you upload in the page builder is deleted after 7 days unless a pull request uses it:

| When | How long the file is kept |
| --- | --- |
| You upload it | 7 days |
| You open a pull request with a page that uses it | At least 30 days from then. Each change to the pull request starts the 30 days again. |
| The pull request is merged | For good, even if it's later removed from the page |
| The pull request is closed without merging | Until the date it already has |

Opening a pull request is what keeps a file, because the preview of your page has to build. A draft isn't enough, as it's only in your browser.

The page builder shows the date when you upload a file and when you search for one, such as "Deleted on 23 December unless you open a pull request". Files are usually deleted that morning, Melbourne time. If you have a draft open, or come back to one, it warns you about files that go within 2 days, and shows an error for any that have gone.

If a file was deleted, upload it again. You can use the same name. Deleted files can't be brought back, so keep your own copy until the page is published.

Files that are already on the site are never deleted this way.

### Images from other sites

These stop the page being published, so upload a copy instead. You can still link to a PDF on another site, such as a journal paper.

### Replace an image or file

You can change an image or file on every page that uses it, without editing the pages:

1. In the page builder, choose **Image** or **Download**, then find the file and select it.
2. Choose **Replace this image** or **Replace this file**. It lists the published pages that use it.
3. Check those pages. If their text or image descriptions won't match the new file, edit them too.
4. Choose the new file, then **Replace it on the live site**.

This changes the live site in a few minutes, without a review. The name stays the same, and the old file is kept. An image can only be replaced with an image, and a file with a file, but the type can change, such as PNG to JPG or PDF to XLSX. If a link says "PDF", remember to change it.

If the old file is permanent, so is the new one. If it's a new upload that can still be deleted, all its versions are kept until the latest date that any of them has.

### Put back an earlier version

If you replaced the wrong image or file, or the new one isn't right, you can put back an old one:

1. In the page builder, choose **Image** or **Download**, then find the file and select it.
2. Choose **Other versions of this image** or **Other versions of this file**. You only see this if it has been replaced before.
3. Check the pages that use it, as you would when you replace it.
4. Choose a version by its date and picture, then **Put it back on the live site**. To look at one first, open it.

This also changes the live site in a few minutes, without a review. It only changes that file, and every version is kept, so you can change your mind. The dates are when each file reached our file store. Files from our old site were all copied there together, so they're older than their dates.

## YouTube videos

Use the last part of the video's address, after `v=`, as its `id`. Give it a useful `title`:

```mdx
<YouTube id="Eg2wYKHsvN4" title="How to search for a marker" />
```

## Renaming pages and headings

Help icons in Pretzel link straight to our pages and headings, so a rename can break them.

- **Page:** you can change its `title` freely. If you rename the file, update `meta.json` and add a line to `redirects.mjs` sending the old address to the new one.
- **Heading:** avoid changing it. If you need to, ask a developer first.

## For developers: upload from your computer

The page builder's upload button is usually easier. To use the command line instead, you need [Bun](https://bun.sh) 1.4 or later and [Node.js](https://nodejs.org) 24, a copy of this repository and access to the Plantinformatics team on Vercel. Set up once:

```bash
bun install
bunx vercel link            # team Plantinformatics, project pretzel-documentation-website
bunx vercel env pull .env.local
```

Then, on the pull request's branch:

1. Upload the file. You can give a file on your computer or a web address.

   ```bash
   bun run upload ~/Desktop/results.png images/basic-functions/search-tab/search-results.png
   ```

2. Paste the Markdown it prints into the page, and describe the image.
3. Commit the page. Run `bun run check:media` to check you got everything.

Where files go:

| What | Path |
| --- | --- |
| Image on one page | `images/<section>/<page>/<what-it-shows>.<ext>` |
| Image on several pages | `images/shared/<what-it-shows>.<ext>` |
| Image on the home page | `images/home/...` |
| File on one page | `downloads/<section>/<page>/<file>` |
| File on several pages | `downloads/shared/<file>` |
| Workshop file | `downloads/workshops/<year>-<event>/<file>` |
| Upload template | `downloads/upload-templates/<file>` |

Use lowercase words joined with hyphens. Describe what the image shows, without numbers for order: `search-results.png`, not `image-3.png`.

Files from the upload command are kept for good, even if no page uses them.

The upload command can't replace a file, because browsers keep the old one for 30 days. Use the [page builder](#replace-an-image-or-file) instead.
