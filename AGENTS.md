# AGENTS.md

Keep AGENTS.md updated with project status

## Purpose

A personal fork of [vuejs/language-tools](https://github.com/vuejs/language-tools), kept so I can use the Vue Content Mapper in my own editor before it ships upstream. It has one user: me. Optimise for "works in my IDE", not for upstream review.

## What's in `master`

- **Upstream** `vuejs/language-tools` `master` (remote `upstream`).
- **PR [#6170](https://github.com/vuejs/language-tools/pull/6170)** "content mapper (v4 alpha)", merged in from `upstream/feat/vue-content-mapper`. Its code lives mainly in `packages/content-mapper`.
- **My edits** on top, so the merged result actually runs: conflict resolutions in the merge commits and fix-up commits after them. List them with:
  ```bash
  git log --oneline --no-merges upstream/feat/vue-content-mapper..HEAD
  ```
- **A modified VS Code extension** (`extensions/vscode`) wired to the Content Mapper, so it works in my editor. Build it into a `.vsix` and install that locally.

## Working here

- Push to `origin` (my fork). PRs, issues and comments on `vuejs/language-tools` are mine to open; draft them for me instead.
- To sync, merge `upstream/master` and `upstream/feat/vue-content-mapper` into `master`, then rebuild and check the extension still loads the Content Mapper.
- The extension keeps the upstream ID `Vue.volar`, so a local `.vsix` replaces the Marketplace "Vue (Official)" install, and a Marketplace update overwrites it.

## Status

- Base: PR #6170 at `v4.0.0-alpha.6`, plus 23 upstream fixes ported from up to alpha.16 (2026-12-22), among them the completion after a trailing `.` in a template expression (#6370, #6259).
- A full merge of alpha.16 conflicts with the fork's v3-parity options (`strictVModel`, `checkUnknown*`), which upstream removed and reports as errors. My projects set them to `false`, so port or drop them first.
- Projects load `@vue/content-mapper` from their own `node_modules` (a release tarball of this fork), not from the extension: a mapper fix needs a new tarball there, not only a new `.vsix`.
