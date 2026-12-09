# Pretzel Documentation Website

This project is a documentation website for Pretzel, an interactive web application designed for genomics data visualization and analysis. The documentation covers:
Core features of Pretzel for translating genomics outputs into research and breeding insights

- Self-hosting instructions for setting up private Pretzel instances
- User stories demonstrating practical applications like identifying virus-resistant plant genetic resources and analyzing wheat yield QTLs
- Documentation for Lamington, a related tool that provides a GUI wrapper for Core Hunter to create genetic diversity sets

The site is built using MkDocs with the Material theme. The documentation serves both end-users working with public genomics data and organizations wanting to host their own Pretzel instances for private data analysis.

## Local Development

Dependency versions are pinned in `requirements.txt`. Update them deliberately (and test the build) rather than relying on `latest`.

### With Python

    pip install -r requirements.txt
    mkdocs serve

### With Docker

The `squidfunk/mkdocs-material` image does not include the `mkdocs-redirects` plugin, so install the pinned requirements when the container starts. Run this in the directory where you have pulled this repo to get a live preview while you make changes:

    docker run --rm -it -p 8000:8000 -v ${PWD}:/docs --entrypoint sh squidfunk/mkdocs-material:9.8.2 -c "pip install -r requirements.txt && mkdocs serve -a 0.0.0.0:8000"

Either way, the preview is available at

    http://localhost:8000/

See the [MkDocs Material documentation](https://squidfunk.github.io/mkdocs-material/getting-started/) for more on the Docker image.

## Building

    pip install -r requirements.txt
    mkdocs build

or with Docker:

    docker run --rm -v ${PWD}:/docs --entrypoint sh squidfunk/mkdocs-material:9.8.2 -c "pip install -r requirements.txt && mkdocs build"

This will create a directory called `site` in the root directory.

## Maintenance notes

### Pages not in the navigation

The following pages are not listed in `nav` in `mkdocs.yml`, but MkDocs still builds and publishes them, and they appear in site search:

- `docs/AGG-User-group-documentation/Use-case-3.md`
- `docs/Basic-Functions/Axis-flip-orientation.md` (duplicates the Flip Axis section of `Axis-Title-menu-layout.md`)
- `docs/Deprecated/*`

These are intentionally left in place for now. To stop them being published or searched, use `exclude_docs` or `not_in_nav` in `mkdocs.yml`.

### Known content issues (to fix later)

- `docs/Basic-Functions/Upload-tab.md`: in the supported datasets table, the `Map|DataName` row lists its data type as "Alignment".
- `docs/Basic-Functions/Genotype-tab.md`: the "New feature in v3.9.0" callout says "Genotype data can now be viewed in the genotype table"; it should probably say passport data.
- `docs/Basic-Functions/View-tab.md`: the QTL Controls section has headings with no content.
- `docs/Self-Hosting/Quick-setup.md`:
    - The setup command creates `docker-compose.prod.yaml`, but the code block is titled `pretzel.compose.prod.yaml`.
    - The sample compose file pins `plantinformaticscollaboration/pretzel:v3.1.0`, while other pages describe v3.9 features.
    - The "Create Data directories" block is not valid syntax (`DATA_DIR= mongodb/db0`, missing space before `#`).
- `docs/Self-Hosting/Extended-features.md`:
    - Refers to the compose file as `docker-compose.yaml`, which doesn't match Quick setup.
    - The image reference `plantinformaticscollaboration/latest` is not valid; it should be `plantinformaticscollaboration/pretzel:<tag>`.
    - `$logDate` is used in the build command but never defined.
- `docs/lamington/setup.md`: the expected "successful start" output includes `Failed with error: there is no package called 'plotly'`. Either the image is missing the package or the line should be removed from the example.
