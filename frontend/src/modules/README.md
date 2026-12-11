# Feature Modules

Self-contained QS business features (`projects`, `boq`, `measurement`, `takeoff`, `valuation`, `variations`, `materials`, `photos`, `ai`).

## Module Structure & Rules
- `domain/`: Pure TypeScript math/rules + `*.test.ts` (no React, Dexie, or Supabase).
- `data/`: Repository layer—the only code allowed to read/write Dexie and enqueue `outbox` entries.
- `hooks/`: Reactive hooks (`useLiveQuery` / state) bridging `data/` and `domain/` to UI.
- `ui/`: Components and screens.
- `index.ts`: Public API—cross-module imports must go through `index.ts`.