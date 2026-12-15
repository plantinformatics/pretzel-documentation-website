# Writing guide

You can do everything here in your web browser, with a GitHub account.

## Write or edit a page

The easiest way is the [page builder](https://docs.plantinformatics.io/builder/). It shows how your page will look as you type, and points out mistakes. It asks for a password, which the docs team can give you, and remembers it for 30 days.

To share a link that opens it without asking, add `#password=` and the password to the end: `https://docs.plantinformatics.io/builder/#password=...`. Only send it to people who should have the password.

1. Choose a page to edit, or **New page**.
2. Make your changes. Pages are written in Markdown, and the buttons add images, cards, tabs and other blocks for you.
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

In the [page builder](https://docs.plantinformatics.io/builder/), choose **Image**, then **Upload an image**. Give it a name and describe what it shows, for people who can't see it. Anyone can open an uploaded file. Use **Download** to upload other files, such as a PDF.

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

Images from other sites stop the page being published, so upload a copy instead. You can still link to a PDF on another site, such as a journal paper.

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

Never replace a file, because browsers keep the old one for 30 days. Upload it as `search-results-v2.png` and use its new name in the page.
