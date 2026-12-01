# benny

benny gives you two capy automations for slack issue reports. one triages each report. the other reproduces confirmed bugs and may prepare a small draft fix.

the files in this directory are setup and automation sources. pstack's own skill list does not include them. setup installs the two operational skills into your project drive.

## set it up

1. in a capy thread of the project that will run the automations, point capy at [`FOR_AGENTS.md`](./FOR_AGENTS.md). setup-benny stays in this source pack, so a pstack install does not offer it as a `$` command. name the target repository.
2. let setup install `triage-issue-reports` and `reproduce-and-fix-issues` into the project drive's `skills/`, so every automation run in that project sees them. it must preserve skill folders it did not install and review conflicts instead of overwriting local edits.
3. let setup confirm that pstack's shared skills reach automation runs in that project through a project or organization drive install:

```text
why, tdd, unslop, and the principle skills benny names
```

4. keep user-owned configuration in the project drive under `benny/`, outside `skills/`. adapt [`configuration.example.yaml`](./templates/configuration.example.yaml) into `benny/config.yaml` and [`feature-map.example.md`](./skills/reproduce-and-fix-issues/references/feature-map.example.md) into `benny/feature-map.md`. secrets stay in capy environment variables.
5. let setup create both automations with `enabled: false` and run one test of each with `tools.automation.trigger`. see [automations](https://docs.capy.ai/automations).
6. enable an automation only when you ask for it. then send a harmless test report and verify every source-channel post stays in the original thread.
