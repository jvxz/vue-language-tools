# AGENTS.md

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
