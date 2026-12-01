# Triage automation prompt

> Source material for setup. Paraphrase this intent into the `prompt` of a `tools.automation.create` call after the operational skills are installed in the project Drive.

Read and follow the installed `triage-issue-reports` skill for this run.

Configuration source, relative to the project Drive root. Never copy its values or the skill's text into the prompt:

```text
benny/config.yaml
```

Trigger: the triggering Slack event arrives as run context. Read the source channel ID, message `ts`, and `thread_ts` from it.

The creation intent should describe this as a new top-level report in the configured source Slack channel.

Treat the source channel and root thread timestamp as immutable. If either is missing or does not match configuration, stop without posting or writing to the issue tracker.

The installed skill owns classification, attachment review, cause tracing, routing, dedupe, tracker writes, and the final verdict. Post no progress messages. Never post a root message in the source channel.

Slack posts: post exactly one verdict reply in the source thread through Capy's Slack tools. Post nothing else to Slack. The run's own summary stays in its Capy thread.

The coordinator is the only Slack poster. Any delegated subagent must be read-only, return findings only, and receive an explicit ban on every Slack write.

End the single verdict with exactly one configured marker:

```text
[benny:bug]
[benny:performance]
[benny:other]
```

A bug or performance marker may add `tracker=<issue>`.
