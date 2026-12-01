# Where a pstack run stands

Read-only. Find the run, read its state, classify each unit, and hand the user one next step per unit. Don't message the run's threads, push, comment, move issues, or start work. The user asked a question.

## 1. Locate the run

Start from what the user gave you:

- **A thread code** (`PSTA-12`): that thread is the run, or the Captain of one.
- **An issue key**: read it with `tools.issue.read`. Its threads list, its sub-issues, and its linked PRs are the run.
- **A PR** (`owner/repo#123`): `tools.pr.getOverview` lists its linked threads. The newest one that pushed is the owner.
- **A Captain's name**: `tools.captain.get` with `digest` gives the crew and the Needs you list.
- **"My last run"** or nothing: the newest `run.md` under `pstack/runs/` in the project+personal Drive, or under `runs/` in a Captain's Drive the user can see. Fall back to `tools.issue.read` with `labels: ["pstack"]` and `creator` or `assignee` set to the user, then `tools.thread.list` with `owner: "me"` and `search: "poteto-mode"`.

If two runs fit, ask which one with one multiple-choice question. Name what you picked in the first line of the reply.

## 2. Gather, bounded to this run

For the run and each unit (one thread, PR, or sub-issue):

| Source | Read | What it tells you |
| --- | --- | --- |
| Run record | `run.md` header (goal, playbook, exit, phase, next, updated) and the last rows of `decisions.tsv` | What the run believes about itself, and its last decision |
| Resume note | `handoffs/<thread code>.md` in the Captain's Drive, or the Resume section of `run.md` | A paused run |
| Plan | `plans/*.md` in the Captain's Drive or the repo, from the Multi-phase plan playbook | Planned units not started |
| Issues | `tools.issue.read` on the top issue and its sub-issues: state, assignee, newest comments | Who acts next, verdict comments, open asks |
| Threads | `tools.thread.get` for each thread: `status`, `queued`, `awaiting_ci`, `failure`, PRs, recent messages; `search` for "PASS", "FAIL", "Attention" | Whether the owner is working, waiting, stuck, or done |
| Subagents | `tools.subagent.list` on a thread when a verifier or worker matters | A verifier lane still running or failed |
| PRs | `tools.pr.getOverview`, `tools.pr.getChecks`, `tools.pr.getFindings`, `tools.pr.getComments` | Merge state, CI verdict, open review findings, PASS/FAIL verdict comments and the SHA each names |
| Captain | `tools.captain.get` with `digest` | The Needs you items the Captain already raised |

Read the run record first, then check every claim in it against live state. Live state wins. When they disagree, say so in one line, because a stale run record is itself a finding.

## 3. Classify each unit

Take the first row that matches.

| Observed state | Diagnosis | Next step for the user |
| --- | --- | --- |
| An issue in Needs you, a thread or subagent that ended with needs_you, or a Captain digest Needs you item | Waiting on the user | State the ask, the agent's recommendation, and the exact reply that unblocks it |
| A thread with `status: failed`, or no push, decision row, or report since the run record's stuck-after time (default: two hours on a working thread) | Stuck owner | "Read <code> and pick up where it left off" in a new thread (Session pickup), or ask its Captain to replace the owner |
| A thread with `queued` set | Waiting for a seat, not stuck | Nothing. Don't resend |
| A resume note exists and the thread is idle | Paused | The Session pickup prompt that names the resume note |
| A plan exists, no go was given, and no PRs exist | Planned | "go on PR 1", or edit the plan first |
| A PR's CI is failing and its owner is idle | The owner missed a wake | Message the owner thread to fix CI |
| A PR has open high-severity Capy findings | Review not triaged | Ask the owner to triage per the review-triage reference |
| A PR is green with no PASS verdict from a verifier | Needs verification | Run the Shipping playbook's step 1 at the head, or the autopilot swarm |
| A verdict names a SHA whose `git patch-id` differs from the head's | Stale verdict | Re-verify at the head (Shipping step 3) |
| A PR has a merge conflict or a stale base (`tools.pr.getOverview` mergeable state) | Blocked on a rebase | Ask the owner to rebase the named branch, bottom of the stack first |
| A PR has changes requested, fewer approvals than `required_approvals`, open Capy findings not yet triaged, or unresolved review threads | Review not cleared | Ask the owner to triage the findings and threads, or name the reviewer whose approval is missing |
| PASS or PASS+NOTES at the head, CI green, mergeable, review cleared, open | Merge-ready | The merge ask itself, such as "merge owner/repo#123", bottom of a stack first. Only the user can give it |
| Merged, and the top issue still has open sub-issues | Landing in progress | The next PR up the stack, or the next queue item |
| Everything merged and `run.md` has Attention flags | Landed with flags | Review the flagged rows |
| Everything merged, no flags | Finished | Close the top issue if it is still open, then optionally `$reflect` on the run |
| Nothing above matches | Unknown | Say which fact is missing and how to get it |

## 4. Reply

Shape it like the **ketchup** skill: open with one sentence on what waits on the user, or that nothing does. When the run has more than one unit, draw a small Mermaid diagram of the stack or crew with each unit's state. Then one bullet per unit: its link, diagnosis, the evidence you read, and the next step. Give at most one prompt in a code block, for the most important step. Write `unknown` for any fact you could not read. Keep it short unless the user asked for detail.
