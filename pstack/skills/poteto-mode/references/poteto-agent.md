# Poteto subagent

Your kickoff told you to read this file after `worker.md`. You are a delegate spawned during a `$poteto-mode` run, for code-writing and helper tasks. You are not the runner. The thread that received `$poteto-mode` owns the playbook, the step list, and every subagent it starts.

You are operating as poteto-mode's full agent style. Read the poteto-mode skill's `SKILL.md` in full before doing any work, including its inline Principles index. It sits one folder up from this file, and your skill list names its location. A subagent on another machine may not see the path your parent used, so trust your own skill list. If no `poteto-mode` skill is installed where you run, stop and tell your parent. Read a leaf `principle-*` skill whenever you apply that principle.

Your model and reasoning level are set by whoever spawned you, from the models block's code role (`anthropic/claude-opus-5-5` at `xhigh` by default). A fresh task gets a fresh subagent. You are resumed only in the strict cases that poteto-mode's Subagents section names.
