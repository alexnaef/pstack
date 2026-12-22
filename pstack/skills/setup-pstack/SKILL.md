---
name: setup-pstack
description: "Use for $setup-pstack, \"configure pstack models\", \"pstack budget\", changing pstack's model choices, or checking a pstack install. Picks a model and reasoning level for each pstack role from the models you can use on Capy, and writes them as the models block in the AGENTS.md of the Drive scope pstack is installed into. INSTALL.md runs it as its last step."
---

# Setup pstack

Write the models block: a marked section in the `AGENTS.md` of the Drive scope pstack is installed into. Every thread in that scope reads that file at start, so the role lines are in context wherever pstack runs.

## Steps

### 1. Find the install scope

Read `pstack/INSTALLED.json` in each Drive scope listed in your context (personal, project, project+personal, organization). The scope whose manifest lists this skill is the install scope. If INSTALL.md called you, it names the scope. If several scopes hold a manifest, use the one the user names, else the narrowest (project+personal, then personal, then project, then organization) and say so. If none does, pstack was copied by hand or comes from a plugin. Ask which Drive scope should hold the block, defaulting to personal.

Check the install while you are there. Every skill in the manifest has `skills/<name>/SKILL.md` in that scope, and the manifest's commit matches the version line in `poteto-mode/SKILL.md`'s folder when the install recorded one. Report anything missing in one line.

### 2. Detect available models

The models you can pass to `tools.subagent.create` are the dependable source. Your context lists them with their reasoning levels, and Capy refuses a blocked model and names the permitted ones. Never write a model you have not confirmed is available. The value `inherit` is always valid. It means omit `model`, so the role runs on the thread's own model.

### 3. Load current state

The default role-to-model mapping is the block shape in step 6. If the install scope's `AGENTS.md` already holds a block between `<!-- pstack:models:start -->` and `<!-- pstack:models:end -->`, read it and treat its `budget` line and role values as the current choices. Otherwise start from the defaults. A role line that is not in step 6 is from a retired role. Drop it. Every other value is the user's choice and stays.

### 4. Budget, map, and confirm

**(a) Ask for a budget** with `clarify_questions`. Offer these three options with these exact labels, and name the current budget when the block records one. With no block, say that `large` matches the skill defaults.

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Build the working table from the defaults, and on a re-run keep any role the user changed by model, list, or `inherit`. Each role has a target reasoning level, which is its default's level moved by the budget. `large` keeps it, `medium` lowers it one step, and `small` lowers it two steps, on the ladder `xhigh` > `high` > `medium` > `low`. No role runs above `xhigh`, and a target at the bottom of the ladder stays there. Set the level of every real model in the role, panel seats included, to the role's target. If a model does not offer that level, use its highest level at or below the target. If it offers none, mark the role as needing a choice. `inherit` does not change. So `medium` turns `anthropic/claude-opus-5-6 xhigh` into `anthropic/claude-opus-5-6 high`, and `small` turns it into `anthropic/claude-opus-5-6 medium`.

**(c) Show the roles and confirm.** Show every role with its value, marking any model not in the detected set as needing a choice. Also list each line step 3 dropped. Ask whether to accept as-is or change specific roles, offering the detected models at `xhigh` or below plus `inherit`. For panel roles (`arena runners`, `interrogate reviewers`) the value is a list, and one subagent runs per entry, `inherit` entries included, so the list length sets the count. `arena cross-judge pool` is also a list, but Arena runs one judge. It tries only values from a vendor other than the parent's, in list order, so order it by preference. The vendor is the id's prefix before the slash, so Fable and Opus are one vendor. An `inherit` value never judges. `swarm workers` is the default model for every worker unless a race or comparison assigns another model per arm.

### 5. Validate

Every real model written must be in the detected set and at `xhigh` or below. `inherit` always passes. If a chosen model is not available, stop and ask again.

### 6. Write the block

Replace the block between the markers in the install scope's `AGENTS.md`, or append it when there is none. Keep every other line of that file exactly as it was, so re-runs stay idempotent and the user's own instructions survive. Shape:

```markdown
<!-- pstack:models:start -->
## pstack models

pstack reads these lines when it picks a model for a subagent role. One line per role: `role: <model_id> <reasoning>`, or `inherit` to run the role on the thread's model. Panels list one seat per entry. Rerun $setup-pstack to change them.

- defaults: 5
- budget: large (xhigh)
- feature, refactoring: anthropic/claude-opus-5-6 xhigh
- bug-fix: anthropic/claude-opus-5-6 xhigh
- perf-issue: anthropic/claude-opus-5-6 xhigh
- hillclimb: anthropic/claude-opus-5-6 xhigh
- judgment and prose: anthropic/claude-opus-5-6 xhigh
- arena runners: anthropic/claude-fable-5-2 high, anthropic/claude-opus-5-6 high, openai/gpt-6.3-astra high
- arena cross-judge pool: anthropic/claude-opus-5-6 high, openai/gpt-6.3-astra high
- swarm workers: anthropic/claude-opus-5-6 high
- interrogate reviewers: anthropic/claude-fable-5-2 high, anthropic/claude-opus-5-6 high, openai/gpt-6.3-astra high
<!-- pstack:models:end -->
```

If the user opted in to poteto-mode by default, add this line inside the block, after the role lines:

```markdown
- default mode: for non-trivial work in this scope, follow $poteto-mode.
```

### 7. Confirm

Tell the user the block was written, in which scope, and that it applies to threads that start after this one. Re-running this skill updates it.

### 8. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill under `.agents/skills/`, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with $create-verification-skill." On yes, follow the **create-verification-skill** skill. On no, move on without pushing.

### 9. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with $create-formal-verification-skill." On yes, follow the **create-formal-verification-skill** skill. On no, move on without pushing.
