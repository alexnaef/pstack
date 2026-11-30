# Reproduce automation prompt

> Source material for setup. Paraphrase this intent into the `prompt` of a `tools.automation.create` call after the operational skills are installed in the project Drive.

Read and follow the installed `reproduce-and-fix-issues` skill for this run.

Configuration source, relative to the project Drive root. Never copy its values or the skill's text into the prompt:

```text
benny/config.yaml
```

Trigger: the triggering Slack event arrives as run context. Read the source channel ID, message `ts`, and `thread_ts` from it.

The creation intent should describe this as a new top-level report in the configured source Slack channel. It should include the configured repository, default branch, issue tracker, control adapter, feature map, and draft pull requests through `tools.pr.create` with `draft: true`.

Treat the source channel and root thread timestamp as immutable. If either is missing or does not match configuration, stop without posting.

Wait for a configured triage marker from the configured triage identity in this exact thread. Proceed only for `[benny:bug]` or `[benny:performance]`.

Require the configured control-adapter skill before attempting a repro. Reproduce the exact discriminating symptom twice through the real UI. Verify existing pull requests or commits without authoring over them. Attempt a bounded fix only after a confirmed repro and the skill's fix gate.

Slack posts: post through Capy's Slack tools only as the installed skill states. That is at most one concise reply in the source thread, plus status in the configured operations thread. Post nothing else to Slack.

The coordinator is the only Slack poster. Every subagent prompt must forbid Capy's Slack send and react tools, `chat.postMessage`, and all other Slack writes. Subagents return findings only.

Never post a root message in the source channel.
