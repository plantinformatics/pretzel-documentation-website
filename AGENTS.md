<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels, each named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Repo rules

Before merging, run `bun run lint`, `bun run types:check` and `bun test`.

Once those pass, and you've checked any visual change in a browser, you may merge your own PR with the admin bypass. Never bypass review for a PR that changes `content/`: leave it for a person.

## Working on tickets

When building from tickets, one main agent coordinates and subagents do the work.

- Give each ticket its own subagent, branch and worktree. Run tickets in parallel only if they don't block each other or change the same files.
- Subagents report to the main agent: what changed, what they tested, and any blockers. They don't ask the user directly.
- The main agent checks the results, opens and merges PRs, and gives short updates: done, in progress, and needs your input.
- For small changes without a ticket, don't use subagents.
