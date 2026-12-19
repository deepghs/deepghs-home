# DeepGHS Home Page

## Local development

Use the pnpm version pinned in `package.json`. Running scripts through pnpm selects the Node.js 26 runtime pinned in `pnpm-workspace.yaml` without changing your system default.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Checks before publishing

```sh
pnpm exec eslint .
pnpm run build:ghpages
```

The GitHub Pages build writes the static site to `.output/public`.
