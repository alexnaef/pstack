# benny automation intent

## what i want to automate

i want two capy automations that work together in one slack issue channel.

### automation 1: triage issue reports

- trigger: when someone posts a new top-level report in my configured source slack channel, i want this automation to start on that report and keep its original thread coordinates. a capy slack trigger on top-level messages in that channel, gated by the run-when sentence "a new top-level report of a bug, performance issue, feature request, or question".
- behavior: i want it to read the thread and attachments, classify the report as a bug or performance issue, feature request, question or feedback, or reroute, and trace the likely owning layer before routing.
- tracker: i want it to search my configured tracker for duplicates, update a confident duplicate, and create a ticket only for a clear net-new bug. capy issues are the default tracker. linear is an option.
- tools: i want slack thread read and reply access through capy's slack tools, my configured tracker, and my optional routing map.
- outcome: i want exactly one reply in the source thread with a short verdict and `[benny:bug]`, `[benny:performance]`, or `[benny:other]`. a bug or performance marker may include the tracker issue.
- boundary: i never want this automation to post a root message in the source channel.

### automation 2: reproduce and fix confirmed bugs

- trigger: i want this automation to start from the same new top-level report, or another supported trigger chosen during setup such as an on-demand or webhook trigger, then wait for the trusted triage marker in the original thread.
- gates: i want it to stop when someone clearly owns the fix. if an existing pull request or merged commit may fix the report, i want verification instead of a competing change.
- behavior: i want it to use my configured control adapter and feature map, reproduce the exact symptom twice through the real ui, and capture screenshots, video, and a read-only state cross-check.
- fix: i want it to verify existing pull requests without authoring over them. after a confirmed repro, it may attempt one bounded root-cause fix, use tdd when the test is cheap, smoke the blast radius, and open a draft pull request with `tools.pr.create` only when before-and-after proof passes.
- tools: i want slack thread read and reply access through capy's slack tools, repository and history access, draft pull request creation, my configured tracker, and my control adapter.
- outcome: i want evidence and a verified result in the source or optional operations threads, plus an optional draft pull request. updates should be concise.
- boundary: i never want this automation to post a root message in the source channel.

### shared rules

- i want the source channel and root thread coordinates to stay immutable for the whole run.
- i treat utility and debug bots as evidence, not delegation or fix ownership.
- i allow subagents to help, but they cannot post to slack or receive slack credentials.
- i want each prompt to state every slack post it may make. capy automations post to slack only when the prompt says so.
- i want the two operational skills installed in my project drive's `skills/`, so every automation run in the project sees them.
- i want pstack's shared skills such as `why`, `tdd`, `unslop`, and the required principle skills to reach automation runs in the project through a project or organization drive install.
- i want each live automation prompt to read and follow its installed skill by name. i do not want copied excerpts.
- i keep user-owned configuration, feature maps, and routing maps in the project drive under `benny/`, outside `skills/`, so skill refreshes cannot overwrite them. secrets live only in capy environment variables.
- i want both automations to fail closed when channel coordinates, tracker access, the control adapter, or the feature map are missing or uncertain.
- i want draft pull requests only. do not merge or deploy.

### my configuration

- source slack channel: `<channel id>`
- optional operations channel: `<channel id or none>`
- repository and default branch: `<repo>`, `<branch>`
- tracker: `<capy issues or linear, labels, intake status, and team and project for linear>`
- routing map: `<project drive path or none>`
- triage identity: `<slack user id the triage automation posts as>`
- control skill: `<the project's verify-<app> skill or another adapter>`
- feature map: `<project drive path, or behavior to paraphrase>`
- models: `<model id and reasoning level, or inherit, for triage, reproduce, code, media review>`
- status emoji strings: `<seen, reproducing, reproduced, blocked, fixing, failed, pull request opened>`
- budgets: `<polling, verdict wait, follow-up, repro, rejection, fix>`
- optional bot token capability: `<none, file download, or editable operations status>`

start from [`configuration.example.yaml`](./templates/configuration.example.yaml) and [`feature-map.example.md`](./skills/reproduce-and-fix-issues/references/feature-map.example.md). copy and fill them in the project drive under `benny/`. keep secret values in capy environment variables.

## for the agent

the human enters setup by pointing capy at this file. setup-benny is not installed, so there is no `$setup-benny` command. run it in a thread of the capy project that will run the automations, so its project drive is mounted.

1. ask which capy project and repository will run the automations.
2. treat the directory containing this `FOR_AGENTS.md` as the source pack: a pstack checkout, or `alexnaef/pstack` fetched into `~/.capy/work`.
3. read and follow `skills/setup-benny/SKILL.md` from the source pack.
4. install `skills/triage-issue-reports/` and `skills/reproduce-and-fix-issues/` into the project drive's `skills/`.
5. preserve every destination-only file. never delete unrelated skills or overwrite user-owned configuration, feature maps, or routing maps under `benny/`.
6. when an installed file differs from the source, review the diff and merge without discarding local edits. if ownership is ambiguous, stop and ask before replacing it.
7. verify that both installed skill folders hold their `SKILL.md` and references.

i want you to confirm that pstack's `why`, `tdd`, `unslop`, and the principle skills used by benny are installed in the project or organization drive. do not count a skill that only the current person's own drive provides, because an automation may run as a service user.

if any shared dependency is missing, stop and explain what failed. offer to install pstack into the project drive, and do it only on my go.

drive skills and configuration need no commit. every automation run in the project reads them as they stand.

create both automations with `tools.automation.create` and `enabled: false`, one at a time, after i approve each one's name, prompt, triggers, and model. then offer one test run of each with `tools.automation.trigger`. never enable either automation until i explicitly ask.

paraphrase this intent and the finished configuration into each prompt. the triage prompt must read and follow the installed `triage-issue-reports` skill. the repro prompt must read and follow the installed `reproduce-and-fix-issues` skill. both read `benny/config.yaml` from the project drive.

for existing automations, find them with `tools.automation.list` and change them with `tools.automation.update` after i approve the change. do not create duplicates.
