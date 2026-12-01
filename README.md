# pstack for Capy

This repository is a hard fork of [pstack](https://github.com/cursor/plugins/tree/main/pstack), ported to [Capy](https://capy.ai). It holds one thing: [`pstack/`](./pstack/), a set of skills for rigorous agent work (principles, the `poteto-mode` playbooks, and the workflow skills they call).

## Install

Paste this into any Capy thread:

```text
Install pstack into my personal drive by following https://github.com/alexnaef/pstack/blob/main/pstack/INSTALL.md
```

Then start a task with `$poteto-mode`, or ask `$poteto-help` where to begin. See [`pstack/README.md`](./pstack/README.md).

## Layout

- `pstack/`: the skills, docs, and the benny automation pack.
- `scripts/check-pstack-docs.mjs`: checks the docs against the tree and fails on leftover Cursor-only names.
- `.github/workflows/check-pstack.yml`: runs that check and the statechart tests.

## License

MIT. See [`pstack/LICENSE`](./pstack/LICENSE).
