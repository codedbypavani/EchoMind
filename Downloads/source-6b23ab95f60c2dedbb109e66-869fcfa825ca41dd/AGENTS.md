# AGENTS.md

- `src/pages`: route pages (Landing, Dashboard, ContentLibrary). `src/components/ui`: shadcn-style primitives. `src/components/app/AppShell.tsx`: sidebar, search and menus.
- `src/data/demo.ts`: the single source of synthetic GlowTheory data. Keep it labelled synthetic.
- `src/lib/metrics.ts`: every metric is computed from records here. Never hardcode numbers.
- `src/state/workspace.tsx`: in-memory store. Milestone 3 replaces it with API and TanStack Query.
- Design tokens are CSS variables in `src/index.css`. Use the token classes (`text-ink`, `bg-surface`, `border-line`).
- Never fabricate memories or AI output. Show honest "not connected" states.
- Continue from **PLAN.md** (milestone 2 is next).
