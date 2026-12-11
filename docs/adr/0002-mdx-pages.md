# 2. Make every page `.mdx`

## Status

Accepted, 2026-12-11

## Context

Most pages were `.md`, where components don't work and nothing warns the writer. We want writers to be able to share things such as logos, cards and videos between pages.

## Decision

Every page is `.mdx`, and all components in `src/components/mdx.tsx` work without importing them. A test fails if a page is `.md`.

## Consequences

- Page addresses and heading links stay the same.
- `<`, `{` and `}` need a `\` before them, and a mistake can stop the site building. Checks catch this before a change is published.
- HTML comments, indented code blocks and pasted video embeds don't work. Use `{/* */}`, three backticks and `<YouTube>` instead.
