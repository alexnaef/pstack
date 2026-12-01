---
name: setup-benny
description: Configure Benny and create its triage and repro automations. Use when installing Benny or changing its Slack, tracker, repository, routing, control, model, or budget settings.
disable-model-invocation: true
---

# Set up Benny

Benny ships as an automation pack inside pstack. It sits outside pstack's `skills/` folder, so a pstack install does not list it. Setup installs its two operational skills into the project Drive, where every automation run in that project sees them ([Skills](https://docs.capy.ai/skills), [Drive](https://docs.capy.ai/drive)).

The human enters setup by pointing Capy at the pack's `FOR_AGENTS.md`, which leads here. This skill stays in the source pack and is never installed, so it is not a `$` command. Run setup in a thread of the Capy project that will run the automations, so its project Drive is mounted under `~/.capy/drive/`.

Benny needs configuration in the project Drive and two Capy automations ([Automations](https://docs.capy.ai/automations)).

Create both automations with `enabled: false`. Never enable one until the user explicitly asks. Never put a secret value in skill files, prompts, or Drive configuration.

## 1. Install the operational skills and check shared pstack skills

Do this before asking for Benny configuration.

Ask which Capy project and repository will run the automations. The source pack is the directory containing `FOR_AGENTS.md`: a pstack checkout, or `alexnaef/pstack` fetched into `~/.capy/work`. The destination is the project Drive's `skills/` folder. A Drive skill installs by writing its files.

Install both operational skills:

1. Create `skills/triage-issue-reports/` and `skills/reproduce-and-fix-issues/` in the project Drive when they are absent.
2. Copy every file of the two source skill folders, references included, to the same relative path.
3. Preserve destination-only files. Never delete unrelated skills or files during install or refresh.
4. Keep user-owned configuration, feature maps, and routing maps under `benny/` in the project Drive, outside `skills/`. Never overwrite them.
5. When an existing installed file differs, inspect the diff and merge without discarding local edits. If ownership is ambiguous, stop and ask before replacing it.
6. Verify that both installed folders contain their `SKILL.md` and references.

This setup file, `FOR_AGENTS.md`, and the templates stay in the source pack. Do not install them into `skills/`.

Verify that these shared pstack skills are installed in the project or organization Drive `skills/`:

- `why`
- `tdd`
- `unslop`
- `principle-separate-before-serializing-shared-state`
- `principle-minimize-reader-load`
- `principle-guard-the-context-window`
- `principle-sequence-verifiable-units`
- `principle-fix-root-causes`
- `principle-prove-it-works`

Do not count a skill that only the current person's own Drive provides. An automation may run as a service user, and the check must hold for every run.

If any shared dependency is missing, stop and explain the failure. Offer to install pstack into the project Drive by its install instructions. Do it only on the user's go.

Drive skills and configuration need no commit. Live automation prompts name the installed skill and `benny/config.yaml`. They must not copy skill contents.

## 2. Adapt the configuration

Open these source examples:

- `../../templates/configuration.example.yaml`
- `../reproduce-and-fix-issues/references/feature-map.example.md`

Create user-owned copies in the project Drive under `benny/`. These are configuration files, not skill files:

- `benny/config.yaml` from the configuration example
- `benny/feature-map.md` from the feature-map example
- `benny/routing.md` when the user wants routing

Fill one feature-map section for every user-facing feature the automation may reproduce. Keep it at the user point of view. Do not freeze implementation details or current code paths in the map.

Do not edit the examples. Skill refreshes may update installed skill files after conflict review, but they must never touch `benny/`.

Paths inside `benny/config.yaml` are relative to the project Drive root. Every run in the project reads the same files, so live prompts name the files instead of paraphrasing their values.

## 3. Fill the required choices

Ask for or confirm:

- Source Slack channel ID
- Optional operations or status channel ID
- Repository and default branch
- Triage identity: the Slack user ID the triage automation posts as. That is Capy's bot user, or the run-as person when `slack_impersonation` is on.
- Issue tracker: Capy issues by default, or Linear. Labels and intake status, plus team and project for Linear.
- Tracker adapter skill or MCP tools when the tracker is not Capy issues
- Optional routing map path
- Required control skill name
- Required user-facing feature-map path
- Status emoji strings
- Pull request URL format
- Polling and effort budgets
- Model for triage, repro, code work, and media review

Write each model as a model id and reasoning level, such as `anthropic/claude-opus-5-5 xhigh`, or `inherit`. `inherit` leaves the automation unpinned, so each run uses the run-as principal's default model. Use only models Capy offers the principal. Capy refuses a pinned model the principal cannot use when the automation is saved ([Automations](https://docs.capy.ai/automations#the-model)). Do not guess an id.

Slack trigger conditions match on IDs, not names. Resolve channel and user names to IDs first.

The source channel, triage identity, repository, tracker, control skill, and feature map must be explicit. Fail setup if any required value stays ambiguous.

Use pstack's `unslop` skill on the final automation names, descriptions, and prompts before saving them.

## 4. Check integration capabilities

The triage automation needs:

- Capy's Slack app in the source channel. Ask the user to run `/invite @Capy` there when it is missing ([Slack](https://docs.capy.ai/integrations/slack)).
- Read access to the source channel and its threads through Capy's Slack tools
- Thread-reply access in that channel
- Attachment download access when reports include media
- Search, read, create, and update access on the tracker: `tools.issue.*` for Capy issues, or Capy's Linear integration ([Linear](https://docs.capy.ai/integrations/linear))

The repro automation needs:

- Read access to the source thread
- Thread-reply access in the source channel
- Optional post access in the configured operations channel
- Repository read and history access in the run's checkout
- `tools.pr.create` with `draft: true`, on a repository Capy's GitHub App covers
- The configured control-adapter skill

Use Capy's Slack tools for reads and posts. They read, send, react, and list channels ([Slack](https://docs.capy.ai/integrations/slack#what-agents-can-do-with-slack)). The optional `BENNY_SLACK_BOT_TOKEN` may fill a narrow gap such as editing one operations status message or downloading an attachment. A person sets its value as a Capy environment variable. Request it with `environment_request_variables`. Never read, print, or store the value.

Do not use undocumented integration endpoints.

## 5. Prepare the routing map

If the user wants reroutes or owner pings:

1. Copy `../triage-issue-reports/references/routing.example.md` to `benny/routing.md` in the project Drive.
2. Replace every placeholder with public or organization-local values.
3. Keep owner pings off by default.
4. Allow a ping only for a configured feature owner or a confirmed likely regression author.

If no routing map is configured, triage may classify a report but must not guess a destination or owner.

## 6. Verify the control adapter

Read `../reproduce-and-fix-issues/references/control-adapter.md` and the user's completed feature map.

Confirm that the named skill can:

- Bring up the target app
- Navigate every mapped feature through the real UI
- Exercise mapped states through declared adapter actions
- Inspect state without forcing the result
- Capture screenshots
- Start and stop a recording
- Clean up its processes and temporary data

If any capability is missing, leave the repro automation disabled. It must fail closed rather than claim a reproduction it did not perform.

## 7. Prepare the live automations

Ask whether this is first-time creation or configuration of existing automations. Check with `tools.automation.list` for automations named by `automations.triage_name` and `automations.reproduce_name`. Read each match's full configuration by its `automation_id`.

Read `../../FOR_AGENTS.md` from the source pack as the primary user-intent source for either path. Use it to understand the two triggers, tools, instructions, outcomes, and shared rules.

### First-time creation

Create one automation at a time.

For each automation:

1. Read the matching prompt template in `../../templates/` as secondary source material.
2. Turn `FOR_AGENTS.md`, the finished Benny configuration, and the template intent into a complete prompt.
3. Tell the prompt to read and follow its installed skill by name and to load `benny/config.yaml` from the project Drive. Do not copy the skill contents into the prompt.
4. State every Slack post the run may make. Capy automations post to Slack only when the prompt says so ([Automations](https://docs.capy.ai/automations#slack-bursts)).
5. Show the user the name, prompt, triggers, model, and options. Get approval before saving.
6. Call `tools.automation.create` with `enabled: false`.
7. Read `slack_channel_access` in the result. If a channel needs an invite, ask the user to run `/invite @Capy` there.
8. Finish this automation before starting the next one.

Create the triage automation from configuration:

- `name`: `benny-triage`.
- `prompt`: read and follow the installed `triage-issue-reports` skill and `benny/config.yaml` for every run. Read the triggering thread and reply only inside it. Post exactly one thread-only verdict through Capy's Slack tools, ending with the configured `[benny:bug]`, `[benny:performance]`, or `[benny:other]` marker and optional tracker issue. Post nothing else to Slack. Never post a source-channel root message.
- `triggers`: one Slack trigger with `event: "message"`, `conditions` of `channels: [<source channel ID>]`, `message_placements: ["top_level"]`, and `grouping_window_seconds: 0` so each report starts its own run. Add the `run_when` gate "a new top-level report of a bug, performance issue, feature request, or question" ([Automations](https://docs.capy.ai/automations#the-run-when-gate)). Leave `ack_reaction` unset.
- `thread_mode: "new"`, so each report gets its own run and coordinates.
- `quiet_slack_posts: true`, so no status card or footer joins the one verdict.
- `repos`: the configured repository and default branch.
- `model`: the triage model. Omit it for `inherit`.
- `enabled: false`.

After the triage automation is saved, create the repro and fix automation:

- `name`: `benny-reproduce`.
- `prompt`: read and follow the installed `reproduce-and-fix-issues` skill and `benny/config.yaml` for every run. Use the configured repository, default branch, tracker, control adapter, and feature map. Wait for a trusted triage marker before acting. Reproduce the exact symptom twice through the mapped real UI and capture evidence. Verify an existing fix without authoring over it. Attempt an optional bounded fix only after a confirmed repro, then open a draft pull request with `tools.pr.create` and `draft: true` when proof and checks pass. Post to Slack only as the skill states: at most one concise source-thread reply, and status in the configured operations thread. Never post a source-channel root message.
- `triggers`: the same Slack trigger as triage, or another trigger the user chose, such as `on_demand` or `incoming_webhook`. Every trigger still waits for the marker.
- `thread_mode: "new"` and `quiet_slack_posts: true`.
- `repos`: the configured repository and default branch.
- `model`: the reproduce model. Omit it for `inherit`.
- `enabled: false`.

### Existing automations

Finish configuration, routing, control-adapter, and feature-map validation. Then show the user each field to change.

For the existing triage automation, check:

- Name and description
- Direct instruction to read and follow the installed `triage-issue-reports` skill and `benny/config.yaml`
- New top-level Slack report trigger, source channel, and `run_when` gate
- Explicit Slack posting policy, thread-only rule, and Benny verdict markers
- Tracker
- `thread_mode` and `quiet_slack_posts`

For the existing repro automation, check:

- Name and description
- Direct instruction to read and follow the installed `reproduce-and-fix-issues` skill and `benny/config.yaml`
- Matching Slack trigger and source channel
- Repository and default branch
- Explicit Slack posting policy
- Draft pull requests through `tools.pr.create`
- Tracker, control-adapter, and feature-map requirements
- Paraphrased marker wait, evidence, verification, and bounded-fix instructions

After approval, apply the change with `tools.automation.update` on the existing `automation_id`. Its `triggers` array replaces the whole trigger set, so pass every trigger to keep. Leave `enabled` as it is. Do not create replacements or duplicates.

### Creation boundary

Create and change automations only with `tools.automation.create` and `tools.automation.update`. Never call Capy's public API with a key from setup.

Enable an automation only when the user explicitly asks, with `tools.automation.update` and `enabled: true`. Do not ask to enable either one until its thread-safety checks pass.

## 8. Test thread safety

Use a test channel or a harmless test report.

Before testing, confirm that both operational skills are installed in the project Drive, that `benny/config.yaml` and every file it names exist there, and that both prompts name their installed skill. If any check fails, stop. Tell the user that the automation cannot be enabled yet.

Offer one test run of each automation with `tools.automation.trigger`. It runs the stored prompt even while the automation is disabled, with no Slack event ([Automations](https://docs.capy.ai/automations#who-the-automation-runs-as)). Each run must find no source coordinates and stop with no post and no tracker issue. Read the run's thread to confirm.

The live checks need a real Slack event, so they run only after the user enables triage, ideally on a test channel. Verify:

1. Triage stores the root `thread_ts` and posts exactly one verdict as a reply.
2. The verdict contains one configured marker.
3. Repro accepts the marker only from the configured triage identity.
4. Repro keeps the same immutable source coordinates.
5. No source-channel root message appears.
6. A delegated worker cannot use any Slack write action.
7. Missing coordinates, a deleted parent, or a failed preflight produces no post and no tracker issue.

Recommend normal traffic only after all seven checks pass.
