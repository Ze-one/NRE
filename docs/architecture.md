# EDMAPRA NRE Architecture

This Vite React app is organized around production ownership boundaries:

```text
src/
  app/          application shell, navigation, routing, and page composition
  features/     domain-owned screens and components
  shared/       reusable UI, hooks, and low-level utilities
  data/         mock/API-shaped catalog data used by the prototype
  types/        shared TypeScript contracts
  config/       environment and runtime configuration
  styles/       global theme, Tailwind, fonts, and base CSS
  assets/       static app assets
docs/           architecture and implementation notes
tests/          unit, integration, and e2e test homes
scripts/        local setup/build/deploy helper scripts
deploy/         Docker, CI, and infrastructure deployment assets
```

The live shell in `src/app/App.tsx` coordinates role navigation, route selection, and global transitions. Domain constants and mock API-shaped records live in `src/data/nreCatalog.ts`; shared contracts live in `src/types/nre.ts`.

Feature screens that were previously grouped under `src/app/components` have been moved under `src/features/*/components`. Reusable generated UI primitives live under `src/shared/components/ui`.
