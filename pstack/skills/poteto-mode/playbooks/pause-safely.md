### Pause safely

**You own a clean stop. Leave a checkpoint a cold-start agent can resume from.** This is explicit only. On "keep going", "going to bed, keep going", or "don't stop", do not pause.

1. Stop at a safe boundary. Finish the current atomic step or back out of it. Start nothing new, and cancel any nested subagents.
2. Take no irreversible action to pause. No PR, and no push except the wip branch on a cloud machine (step 3) or a branch that already has a PR out.
3. Make the work durable. Commit uncommitted edits as one clear `wip:` commit on the current branch so nothing is lost. If the tree is broken, say so in the commit body in one line. On a device thread the commit stays local. On a cloud machine push the wip branch, since the machine does not outlive its sleep. A pushed wip branch is still not a PR.
4. Write the resume note off-context. Capture intent, what you were doing, progress and what's verified, current state, next steps, key files, and gotchas. Write it to the run record (the **show-me-your-work** skill), and in a crew also to `handoffs/<thread code>.md` in the Captain's Drive. Not `/tmp`, since a cold-start agent may run on another machine. If the run record already holds the trail, point at it instead of duplicating it.

**Reply:** where you are in the loop, what's on disk versus still in your head (paths, no diff dumps), the commits you made and whether the tree is clean, and the first action on resume. This is a pause, not a final report.
