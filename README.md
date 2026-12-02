# StudentOS Mobile

Mobile client for the StudentOS ecosystem, built as a pnpm/Expo workspace.

> **Status:** incomplete prototype — published as a private repository first. 14 commits; the working tree still contains 33 untracked files that must be reviewed before being committed. Tests are defined but were not executed during the audit. See *Known limitations*.

## What it does

- `apps/mobile` — the Expo application.
- `packages/design-tokens` — shared visual tokens.
- `packages/shared-types` — shared TypeScript types.
- `packages/ui-components` — reusable components.
- Real light/dark theming resolved through a shared token layer (last recorded commit: `feat(ui,app): real Light/Dark theming via resolveTokens`).

## Stack

TypeScript · React Native / Expo · pnpm workspaces · ESLint · Prettier · Husky + lint-staged · dependency-cruiser · Node 22 (`.nvmrc`).

`.npmrc` sets `node-linker=hoisted` deliberately: Expo/Metro resolves modules from the app entry, so pnpm's strict isolation breaks legitimate transitive dependencies.

## Setup

```bash
corepack enable
pnpm install
```

Node 22 is required. Platform-specific Expo setup (iOS simulator / Android SDK) is not included here.

## Checks

The workspace defines `lint`, `typecheck` and `test` scripts. They were not run during the portfolio audit because the repository is an incomplete prototype; treat them as unverified until the untracked files are reviewed.

## Structure

```
apps/mobile/              Expo app
packages/design-tokens/   tokens
packages/shared-types/    types
packages/ui-components/   shared UI
```

## Known limitations

- No published README existed before this portfolio work; this is the first documented description.
- 33 untracked local files remain outside Git history and are not part of the initial commit.
- No release, no store build and no verified device matrix.
- Relationship to the PWA, Electron desktop and StudentOS ONE variants is intentionally left explicit: this is the mobile client, not a replacement.

## Roadmap

1. Review and commit or intentionally exclude the untracked files.
2. Run `pnpm lint && pnpm typecheck && pnpm test` and record results.
3. Document Expo setup per platform.
4. Share the token package with the other StudentOS front ends.

## Licence

Pending approval. No licence file is added automatically.
