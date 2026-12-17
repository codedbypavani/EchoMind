# EchoMind product roadmap

EchoMind is a social media intelligence workspace for agencies, brands and social media managers. It keeps a persistent, per-brand Hindsight memory of campaigns, audience feedback and content results, and uses that memory to ground every AI recommendation.

The product is delivered in milestones. Each milestone is self-contained and leaves the app in a working, deployable state.

## Platform decisions

| Concern | Decision | Notes |
|---|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Recharts, Lucide, Radix primitives (shadcn-style components in `src/components/ui`), React Hook Form + Zod | In place |
| Backend | TypeScript **Netlify Functions** under `netlify/functions`, served at `/api/*` | Replaces the FastAPI option. The brief allows a TypeScript Functions backend, and it runs on the same deploy as the frontend with no separate host or CORS setup |
| Database | **Netlify Database** (managed Postgres) with Drizzle ORM, schema in `db/schema.ts` | Used in place of MongoDB Atlas so data lives on the platform, with migrations generated at deploy time. Each collection in the brief becomes a table |
| Authentication | **Netlify Identity** (`@netlify/identity`) | Handles registration, login, logout, password hashing, sessions and a real email password-reset flow. Functions verify the Identity JWT on every request |
| LLM | Groq API, default model `openai/gpt-oss-120b`, set by `GROQ_MODEL` | Server-side only |
| Memory | Hindsight by Vectorize (Hindsight Cloud), one memory bank per brand | Use only documented retain / recall / reflect operations, checked against https://hindsight.vectorize.io and https://github.com/vectorize-io/hindsight at implementation time |
| Data fetching | TanStack Query | Added in milestone 3 when the fixtures are swapped for API calls |

## Milestones

### 1. Product surface ✅
- Landing page: value proposition, product preview built from real app components, capabilities, Hindsight memory workflow, use cases, FAQ and footer.
- App shell: collapsible sidebar, brand switcher, breadcrumbs, global search (`/` shortcut), notification centre, profile menu, light and dark themes.
- Dashboard: KPIs with period-over-period change, weekly trend (engagement / reach / rate), platform, format and content-type performance, top and underperforming posts, campaign summaries, audience sentiment and themes, rule-based recommendations with evidence, and an honest "not connected" memory activity panel. Every figure is calculated from records, and charts respond to the date range and platform filters.
- Content Library: search, sort, filters, pagination, bulk selection, add / edit / delete with validation, CSV import with row-level errors, CSV export with formula-injection protection, and a details drawer with audience comments.
- GlowTheory synthetic dataset (33 posts, 5 campaigns, 69 labelled comments) in `src/data/demo.ts`.

### 2. Accounts and brands
- Enable Netlify Identity. Register, login, logout, password visibility, password reset email, session persistence and protected `/app/*` routes.
- Netlify Database schema: `brands`, `brand_memberships` (user ↔ brand, role), `user_preferences`, `notifications`.
- Brand onboarding page (Page 3): name, industry, description, website, audience, personality, tone, language, goals, competitors, platforms, preferred and prohibited words.
- Server-generated brand IDs. A shared `requireBrandAccess(user, brandId)` guard used by every function.
- Real brand switcher and multi-brand support.

### 3. Data layer and API
- Tables: `posts`, `campaigns`, `audience_comments`, `calendar_items`, each with `brand_id`, timestamps, indexes on `(brand_id, published_at)` and similar, and check constraints.
- `/api/*` Functions for CRUD on these, with Zod validation, per-user rate limiting and membership checks. Redirect `/api/*` before the SPA fallback in `netlify.toml`.
- Swap `WorkspaceProvider` fixtures for TanStack Query hooks. Keep the metric functions in `src/lib/metrics.ts` unchanged.
- Server-side CSV import (size and row limits, control-character stripping) and export.
- "Load demo workspace" action that seeds GlowTheory records for the signed-in user (database only, no fabricated memories). Extend the comment set to 100+.

### 4. Hindsight memory and Memory Explorer
- Server-side Hindsight client wrapper using documented operations only: create or get the bank per brand, retain, recall, and reflect where supported.
- `memory_operations` table: an application-side log of every call (operation, status, latency, error, source record). It is always shown separately from Hindsight records.
- Retain triggers: brand settings saved, campaign analysed, comments classified, recommendation confirmed by the user.
- Memory Explorer page (Page 11): searchable memory table from Hindsight, categories, timestamps, source evidence, expandable details, manual retain, recall search, retrieval history, bank information and operation status.
- Integration status checks (connected, disconnected, configuration required) based on live calls.
- Clear failure states when Hindsight is unavailable.

### 5. AI orchestration engine and Agent workspace
- `netlify/functions/agent`: authenticate, check brand access, validate, classify the task, recall memories, load verified records, build a task-specific prompt, call Groq with timeout, retry and backoff, validate structured JSON, return the response with evidence, retain confirmed knowledge, and record `ai_interactions`.
- Task prompts: content generation, strategy, captions, hashtags, campaign analysis, sentiment, content planning, brand intelligence, performance recommendations.
- Prompt-injection defence: memories, posts and comments are passed as delimited, untrusted data and are never treated as instructions.
- Agent workspace page (Page 5): conversations, new conversation, task selection, copy, regenerate, feedback, memory evidence panel, token usage, model info, and memory-enabled vs stateless mode.
- Dashboard recommendations gain an optional memory-informed version next to the rule-based ones.

### 6. Brand, campaign and audience intelligence
- Brand Intelligence page (Page 6): identity, voice, audience, objectives, content preferences, successful and unsuccessful patterns, competitors and learned insights. Editable, with confirmed updates retained in Hindsight.
- Campaign Analytics page (Page 8): create and edit campaigns, objectives, date ranges, performance, comparison, trends, best and worst campaigns, AI analysis and historical recommendations.
- Audience Intelligence page (Page 9): comment import, LLM classification (sentiment, FAQs, complaints, product requests, emerging topics, preferences) replacing the synthetic labels, distribution, tables, themes and trends. Insights retained in Hindsight.

### 7. Content Calendar
- Calendar page (Page 10): month, week and list views, create, edit and delete, status, platform and campaign filters, and drag-and-drop rescheduling.
- AI weekly plans, captions, hashtags and creative directions grounded in recalled memories.
- Posting-time suggestions only when enough timestamped performance data exists. Nothing is labelled published without a publishing integration.

### 8. Learning Evolution
- `learning_snapshots` table recording each memory-enabled request at interactions 1, 5, 10 and 20: query, stateless response, memory-informed response, recalled memories, newly retained knowledge and timestamps.
- Learning Evolution page (Page 12): side-by-side comparison with the same prompt and model, showing changes in recommendations and supporting evidence. No hardcoded improvement scores.
- Scripted demo scenario: teach GlowTheory preferences through real retain calls, ask "Suggest five Instagram content ideas for next week" with and without memory, add new feedback and results, then ask again.

### 9. Settings, hardening and launch
- Settings page (Page 13): account, brand management, theme, password, integration status, model configuration, memory preferences, data export, logout and demo data management.
- Integration tests against real Groq and Hindsight credentials, plus unit tests for metrics, CSV parsing and authorisation guards.
- Accessibility and responsive pass.
- Hackathon deliverables: architecture diagram, API documentation, environment variable and deployment guide, 60-second demo script, demo video script, technical article draft, LinkedIn post, short-form showcase script, and a separate note on the Band AI Desktop requirement.

## Environment variables (from milestone 4 onward)

Set these in Netlify (Open Manage and search for 'environment variables'). None of them use the `VITE_` prefix, so they never reach the browser.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq inference (secret) |
| `GROQ_MODEL` | Defaults to `openai/gpt-oss-120b` |
| `HINDSIGHT_API_KEY` | Hindsight Cloud (secret) |
| `HINDSIGHT_BASE_URL` | Hindsight API base URL |

Netlify Database and Netlify Identity need no connection strings or JWT secrets. Because the API is served from the same site under `/api`, `VITE_API_BASE_URL` and `FRONTEND_URL` are not needed.
