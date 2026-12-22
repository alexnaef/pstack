# pstack on Capy: the mapping

pstack started as a Cursor plugin. This fork runs on [Capy](https://capy.ai) only. This page is the translation table between the two, for two readers: an agent porting a future upstream pstack change by hand, and a maintainer who wants to know why a skill says what it says. `scripts/check-pstack-docs.mjs` fails when a Cursor-only name from the left column shows up anywhere else under `pstack/`, so this page is the one place those names may appear.

Capy facts cite [docs.capy.ai](https://docs.capy.ai). Tool names such as `tools.subagent.create` are the names Capy agents call.

## Conventions every pstack skill follows on Capy

- **Invoke a skill** with `$name` (or `/name`) in a message. Inside a skill, "the **name** skill" means: read `../<name>/SKILL.md` next to this skill and follow it. Every pstack skill sits in one `skills/` folder, so relative links work in a Drive scope, a plugin, or `.agents/skills/`. ([Skills](https://docs.capy.ai/skills))
- **The models block** is a marked section in the `AGENTS.md` of the Drive scope pstack is installed into, written by `$setup-pstack`. Every thread in that scope reads it at start. One line per role, `role: <model_id> <reasoning>`, `inherit` to run on the thread's own model, and panels as a comma list. ([Drive](https://docs.capy.ai/drive), [Instructions](https://docs.capy.ai/instructions))
- **The run record** is `runs/<thread code>/` in the Captain's Drive for crew work, or `pstack/runs/<thread code>/` in the project+personal Drive otherwise. It holds `run.md` (goal, playbook, phase, next step) and `decisions.tsv`. See the **show-me-your-work** skill.
- **Issues** carry multi-thread and multi-PR work: one issue per unit, sub-issues under the goal, the `pstack` label on the top issue. See Capy's built-in `issues` skill.

## Tools and subagents

| Cursor | Capy |
| --- | --- |
| `Task` tool, `run_in_background: true` | `tools.subagent.create` with `start`. Subagents run in the background; a final report wakes the parent. ([Subagents](https://docs.capy.ai/subagents)) |
| `subagent_type: "poteto-agent"` | A subagent whose prompt starts `Read worker.md in the poteto-mode skill folder before anything else.` and which reads `poteto-mode/references/poteto-agent.md`. Capy ignores plugin subagent files. ([Plugins](https://docs.capy.ai/integrations/plugins)) |
| `subagent_type: "comment-sicko"` | A subagent briefed from `no-comments/references/comment-sicko.md`. |
| `subagent_type: generalPurpose` | A plain subagent. |
| `readonly: true` | `machine: "shared"`, the brief says "read only, edit nothing", and the parent checks `git status` after. |
| `environment: "cloud"` | `machine: "fresh"`: its own cloud machine and a clean checkout. |
| `environment: "local"` | `machine: "shared"`, or `machine: "device"` for a writer that needs the person's computer. |
| `cloud_base_branch` | `repos: [{ repo, branch }]` on the subagent. |
| `resume` | `message_agent` to the subagent's path; a stopped subagent resumes. |
| `file_attachments` | `files` on the subagent, or paths in the brief. |
| `AskQuestion` | `clarify_questions`. Workers never call it (see `worker.md`). |
| The todolist tool | No todo tool. Post the step list in the opening working report and keep it current there; for multi-thread work use issue sub-issues. |
| Custom Mode, sticky `/poteto-mode` | `$poteto-mode` per task, or the opt-in line `$setup-pstack` adds to the models block. |
| `create-skill` | Write `SKILL.md` in Capy's skill format directly. ([Skills](https://docs.capy.ai/skills)) |

## Models

| Cursor | Capy |
| --- | --- |
| `claude-opus-5-5-xhigh-fast` | `anthropic/claude-opus-5-6` at `xhigh`. Capy has no fast mode for Anthropic models, so the "always run the fast slug" rule is gone. |
| `claude-opus-5-5-high-fast` | `anthropic/claude-opus-5-6` at `high` |
| `claude-fable-5-2-high` | `anthropic/claude-fable-5-2` at `high` |
| A Gemini panel seat | `openai/gpt-6.3-astra` at `high`. Gemini is not used. |
| `inherit-parent`, `auto` | `inherit`: omit `model`, so the subagent runs on the thread's model. |
| `~/.cursor/rules/pstack-models.mdc` | The models block. |
| A slug the Task tool rejects | Capy refuses a blocked model and names the permitted ones. Fall back to the role default, then `inherit`, and say so. |

## Waiting and watching

| Cursor | Capy |
| --- | --- |
| `/loop`, a watcher subagent, a heartbeat | End the turn and let the event wake the thread: CI results, reviews, conflicts, and merges wake the thread that owns a PR. For anything else, `wait` (timer up to 7 days, or a background command), or `tools.capy.subscribe` (GitHub event, Slack, webhook). Recurring work is an automation. ([Background work](https://docs.capy.ai/async-work), [Automations](https://docs.capy.ai/automations)) |
| `scripts/watch-pr` | Deleted. Read state with `tools.pr.getOverview`, `tools.pr.getChecks`, `tools.pr.getComments`, `tools.pr.getFindings`. |
| `watch-pr --queued-stack` | Merge wakes on PRs this thread owns; `tools.capy.subscribe` on a PR it does not own. |

## Pull requests and review

| Cursor | Capy |
| --- | --- |
| `gh pr create`, `origin pr create`, the run's PR tool | `tools.pr.create`. Only PRs it opens route CI, review, and merge events back to the thread. ([Pull requests](https://docs.capy.ai/pull-requests)) |
| Graphite, Origin's CLI | Not used. `gh` stays for reads the PR tools lack. |
| `gh pr merge`, auto-merge | Only when the person asks for that merge in the thread. Capy enforces this and no instruction overrides it. ([Background work](https://docs.capy.ai/async-work)) |
| Bugbot | Capy review findings: `tools.pr.getFindings`, triaged with `tools.pr.updateFindings`. Other review bots are ordinary review threads; Settings decides whether their comments wake the thread. ([Reviews](https://docs.capy.ai/review)) |
| Comment replies with `gh api .../replies` | `tools.pr.comment` with `reply_to`, then `tools.pr.updateReviewThread`. |

## Agents, history, and places

| Cursor | Capy |
| --- | --- |
| Cursor cloud agent (PR owner) | A crew thread under a Captain, created with `tools.thread.create`. ([Captains](https://docs.capy.ai/captains)) |
| Cursor cloud agent (verifier lane) | A `machine: "fresh"` subagent. |
| Cursor Project, a coordinator chat | A Captain and its crew. |
| "The root agent's store (path in the system prompt)" | The Captain's Drive (`reports/`, `handoffs/`, `runs/`), or the run record. |
| `agent-transcripts/`, `~/.cursor/projects/*` | `tools.thread.get` with `transcript`, `search`, or `materialize` (writes the whole history to a file); `tools.subagent.get` for a subagent; `tools.thread.list` with `search` across the person's threads. ([Background work](https://docs.capy.ai/async-work)) |
| `.cursor/skills/<x>`, `~/.cursor/skills/<x>` | `.agents/skills/<x>` in a repo, or `skills/<x>` in a Drive scope. |
| `.cursor/rules/*.mdc` | Root or nested `AGENTS.md`, or `.capy/rules/`. |
| `~/.cursor/plugins/` | The Drive scope or plugin pstack was installed from; the skill list in context names each skill's location. |
| Cursor worktrees | Device threads run in worktrees under `~/.capy/worktrees/<thread id>`. Cloud machines are disposable. ([Desktop](https://docs.capy.ai/desktop)) |
| Cursor Automations: routines, `update_state`, webhook routines, `SendToUser` secret requests | `tools.automation.create` (created with `enabled: false`, run once with `tools.automation.trigger`), and `environment_request_variables` for secrets. |

## Skills from other plugins

| Cursor | Capy |
| --- | --- |
| `/deslop` (cursor-team-kit) | The **deslop** skill, inlined into pstack. |
| `control-ui` (cursor-team-kit) | `tools.capy.browser` for web pages, the built-in `computer-use` skill for desktop apps, or the project's `verify-<app>` skill from **create-verification-skill**. |
| `control-cli` (cursor-team-kit) | `tools.capy.bash`, with `execution: "background"` or `"detached"` for long processes and servers, and `tools.expose.port` to preview one. |

## Porting an upstream change

1. Read the upstream diff and apply its intent, not its words.
2. Replace every left-column name with its right-column form from the tables above.
3. Run `node scripts/check-pstack-docs.mjs`. It fails on any Cursor-only name that slipped through.
