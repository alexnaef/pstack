### Opening a PR

Invoked at the end of every other playbook.

Work on the thread's branch, and keep unrelated work out of it. On the base branch, `tools.pr.create` opens its own branch. Rebase into small, landable commits. Run the **deslop** skill over the diff before commit.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Body: a one-minute briefing under 40 lines with these `##` headings in order, dropping empty ones: `## Why`, `## What changed`, `## Scope`, `## Tradeoffs` (only rejected alternatives a reviewer would otherwise ask about), `## Blast Radius`, `## Verification`.

Stack follow-ups by base branch. Open PRs ready, with `tools.pr.create` and `draft: false`. The opening thread now owns the PR's CI, review, conflict, and merge events. Babysit is how it handles them.
