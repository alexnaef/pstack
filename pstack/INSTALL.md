# Install pstack into Capy

This file is for the Capy agent that a person pointed here. Follow it step by step. A person starts it with a message such as:

```text
Install pstack into my personal drive by following https://github.com/alexnaef/pstack/blob/main/pstack/INSTALL.md
```

The same message updates an existing install. Every step is idempotent.

## Inputs

Read these from the person's message. Use the default when the message doesn't say.

| Input | Default | Notes |
| --- | --- | --- |
| Scope | personal | One of: personal, organization, project, project+personal. Each is a Drive scope listed in your Drive context and mounted under `~/.capy/drive/<location>/`. Personal reaches the person's threads in every project. Organization reaches everyone's threads, so install there only when the person names it. |
| Source | `https://github.com/alexnaef/pstack` | The repository holding this file. |
| Ref | `main` | A branch, tag, or commit. |
| Models | ask | "use the defaults" skips the budget and role questions in `$setup-pstack`. |

## 1. Fetch the source

Clone the ref into scratch space outside every repository and drive:

```sh
dir=~/.capy/work/pstack-install-$(date +%s)
git clone --quiet --depth 1 --branch <ref> <source> "$dir" || git clone --quiet <source> "$dir" && git -C "$dir" checkout --quiet <ref>
git -C "$dir" rev-parse HEAD
```

Record the commit. Read `version` from `$dir/pstack/plugin.json`. The skills are the folders under `$dir/pstack/skills/` that hold a `SKILL.md`.

## 2. Resolve the target

The target is `~/.capy/drive/<location>/` for the chosen scope, from your Drive context. If the scope is not listed there, stop and say which scopes you can write. Never guess a path.

Read `<target>/pstack/INSTALLED.json` if it exists. Its `skills` list is what a previous install wrote.

## 3. Copy the skills

For each skill folder in the source:

- If `<target>/skills/<name>/` does not exist, copy the folder there.
- If it exists and the previous manifest lists `<name>`, replace it, so files the new version removed go too: `rsync -a --delete "$dir/pstack/skills/<name>/" "<target>/skills/<name>/"`.
- If it exists and no previous manifest lists it, it is the person's own skill. Leave it untouched, skip this pstack skill, and report the conflict at the end.

Then remove every `<target>/skills/<name>/` that the previous manifest lists and the new source no longer has. Upstream deleted or renamed it.

Copy nothing else into the drive. The guide and README stay in the repository, and `$poteto-help` links to them there.

## 4. Write the manifest

Write `<target>/pstack/INSTALLED.json`:

```json
{
  "name": "pstack",
  "version": "<version from plugin.json>",
  "source": "<source>",
  "ref": "<ref>",
  "commit": "<commit>",
  "scope": "<scope>",
  "installed_at": "<ISO8601>",
  "skills": ["<every skill name copied or replaced, sorted>"],
  "skipped": ["<every name skipped as the person's own>"]
}
```

## 5. Check the install

Every name in `skills` has `<target>/skills/<name>/SKILL.md`, and its frontmatter `name` matches the folder. Count them against the source. A mismatch is a failed install: say what is missing and stop before step 6.

## 6. Configure models

Read `<target>/skills/setup-pstack/SKILL.md` and follow it with this scope as the install scope. It writes the models block into `<target>/AGENTS.md`, keeping every other line of that file. When the person said to use the defaults, write the default block without asking. Then ask once whether poteto-mode should be on by default in this scope, unless the message already answered.

## 7. Report

Tell the person:

- the scope and its drive location, the version and commit, and how many skills were installed, replaced, removed, and skipped (name the skipped ones);
- that the skills and the models block reach threads that start from now on, so this thread may not list them yet;
- a first prompt to try, such as `$poteto-mode <a real bug>. repro first, then fix and verify.`, and `$poteto-help` for anything else.

Delete the scratch clone.

## Uninstall

Read `<target>/pstack/INSTALLED.json`. Delete each `<target>/skills/<name>/` it lists, the block between `<!-- pstack:models:start -->` and `<!-- pstack:models:end -->` in `<target>/AGENTS.md`, and `<target>/pstack/INSTALLED.json`. Leave run records under `<target>/pstack/runs/` unless the person asks to delete them too.
