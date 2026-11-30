# WOLLYO

Discover scholarships, internships and global careers, and learn the languages to land them.

Built with **Angular 22** (standalone components, signals, zoneless), **Tailwind CSS 4**,
**Angular Material/CDK**, and **Supabase** (PostgreSQL, Auth, Storage, Row Level Security).

> The app ships with clearly labelled **sample data** (fictional organisations). It runs fully
> without a backend; connect Supabase to enable accounts, saved items and progress.

---

## Quick start

Requirements: Node.js 22.18+ (tested on 24), npm 11.

```bash
npm install
npm start
```

Open http://localhost:4200.

## Scripts

| Command                 | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `npm start`             | Dev server with live reload                                |
| `npm run build`         | Production build to `dist/wollyo`                          |
| `npm run test:ci`       | Unit tests (Vitest via `ng test`), single run              |
| `npm test`              | Unit tests in watch mode                                   |
| `npm run e2e`           | Playwright end-to-end tests (desktop + mobile)             |
| `npm run lint:types`    | Strict TypeScript check of the app                         |
| `npm run seed:generate` | Regenerate `supabase/seed.sql` from the sample data        |

First time running e2e tests: `npx playwright install chromium`.

## Connecting Supabase

### Option A: local stack (Docker)

```bash
npx supabase init          # creates supabase/config.toml (keeps existing migrations)
npx supabase start         # starts Postgres, Auth, Storage locally
npx supabase db reset      # applies migrations + supabase/seed.sql
```

Copy the **API URL** and the **publishable/anon key** printed by `supabase start` into
`src/environments/environment.development.ts`, and set `useSampleData: false`:

```ts
supabase: {
  url: 'http://127.0.0.1:54321',
  publishableKey: '<publishable or anon key>',
},
useSampleData: false,
```

### Option B: hosted project

1. Create a project at supabase.com.
2. Link and push the schema: `npx supabase link --project-ref <ref>` then `npx supabase db push`.
3. Optionally load sample content: run `supabase/seed.sql` in the SQL editor.
4. Put the project URL and **publishable key** in `src/environments/environment.ts`.
5. In **Auth → URL configuration**, add your site URL and `http://localhost:4200`.

### Making someone an admin

Roles can only be changed server-side. For the first admin, run this in the SQL editor:

```sql
update public.profiles set role = 'admin' where id = '<user uuid>';
```

After that, admins can call `select public.set_user_role('<uuid>', 'editor');`.

## This project's Supabase

The app is linked to project `ixrrxdzwbyppvpvgrwop` (URL and public anon key are in
`src/environments/`). Auth works now. To switch the catalogue and the chatbot to live data:

1. **Apply the schema and sample content.** Either paste
   `supabase/migrations/20261020120000_initial_schema.sql` and then `supabase/seed.sql` into the
   dashboard's SQL editor, or run:

   ```bash
   npx supabase link --project-ref ixrrxdzwbyppvpvgrwop
   npx supabase db push
   ```

   Then set `useSampleData: false` in both environment files.

2. **Deploy the chatbot** (needs an Anthropic API key):

   ```bash
   npx supabase secrets set ANTHROPIC_API_KEY=<your key>
   npx supabase functions deploy chat
   ```

   Then set `assistant.useClaude: true` in both environment files.

3. In **Auth → URL configuration**, add `http://localhost:4200` and your production URL.

## Chatbot

A floating assistant appears on every page (bottom-right).

- **Demo mode** (default until the function is deployed): answers from the catalogue with keyword
  matching, so it works with no backend or API key.
- **Claude mode**: the `chat` Edge Function (`supabase/functions/chat/`) calls Claude Opus 5.5 with the
  official Anthropic SDK. It's grounded on published opportunities (read through RLS) and cached
  as a prompt prefix. It uses low effort for quick replies, the API's default refusal fallback, input
  validation, and a basic per-instance rate limit. The Anthropic key is a Supabase secret and is
  never sent to the browser.
- Replies can only link to in-app paths (`[label](/path)`), rendered as router links. No HTML from
  the model is ever inserted into the page.

## Language level test

On `/languages#placement` (or `/languages?test=fr#placement` to preselect a language):

- **Full level test:** 20 minutes, 42 questions per language (7 per CEFR level), in four parts:
  grammar & vocabulary, reading, listening and writing (sentence building and typed answers with an
  accent keyboard). It has a timer with auto-submit, flagging, a question navigator and a review
  screen. Scoring is in `shared/utils/exam-engine.ts`.
- **Quick check:** about 5 minutes and adaptive (`shared/utils/placement-engine.ts`).
- Questions live in `shared/data/placement/` (`xx.ts` + `xx-exam.ts` + `xx-pool.ts`): 84 per
  language, 14 per level. Each attempt draws a balanced paper from this pool, with 2 grammar,
  2 vocabulary, 1 reading, 1 listening and 1 writing question per level.
  - Questions from the last two attempts are avoided (`TestHistoryService`), so a retake is
    entirely new and later attempts are fresh mixes.
  - The quick check draws its 24 questions from the same pool.
  - `banks.spec.ts` guards the content.
- Listening uses the browser's speech synthesis. If no voice exists for the language, the part is
  skipped and not scored.
- Flags are SVGs from the `flag-icons` package (MIT), copied to `/flags` at build time. Arabic
  uses Saudi Arabia's flag (`LANGUAGE_FLAGS` in `shared/components/flag/flag.ts`).

## Security model

- **Only the publishable (anon) key is used in the browser.** Never put the service-role key in
  `src/` or any environment file.
- **Row Level Security on every table.** Visitors read published opportunities only. Members read and
  write only their own profile, applications and files.
- **Column privileges:** members can update their profile fields but never their own `role`.
- **Privileged operations run in Postgres:** `set_user_role()` checks `is_admin()`, and
  `record_quiz_attempt()` validates and rate-limits progress updates. Members cannot write XP
  directly.
- **Private storage:** the `cvs` and `documents` buckets are private, size- and MIME-limited, and
  scoped to `<user_id>/…` folders. Files are shared via short-lived signed URLs.
- **Route guards are UX only.** `authGuard` and `adminGuard` hide pages, and the database enforces
  access. Post-login redirects are restricted to in-app paths.

## Project structure

```
src/app/
├── core/
│   ├── auth/            AuthService (session signals, sign in/up/out)
│   ├── guards/          authGuard, guestGuard, adminGuard
│   ├── services/        opportunities, profile, applications, language-progress, title strategy
│   └── supabase/        lazy Supabase client + row types
├── shared/
│   ├── components/      navbar, footer, logo, icon, opportunity-card, save-button, states, …
│   ├── data/            SAMPLE data (fictional), also the source of supabase/seed.sql
│   ├── models/          domain types and label maps
│   ├── pipes/           deadline / date formatting
│   └── utils/           pure filtering logic (unit tested)
├── features/            lazy-loaded: home, opportunities, languages, dashboard,
│                        career-resources, admin, auth, not-found
└── app.routes.ts
src/environments/        per-build configuration (no secrets)
supabase/migrations/     schema, RLS policies, storage buckets, server functions
e2e/                     Playwright critical-flow tests
```

## Design system

Tokens live in `src/styles.css` (`@theme`): ink surfaces, mist text, **aurora** (action) and
**iris** (accent) colours, Sora for display and Inter for body text. Reusable classes include
`btn-primary`, `btn-secondary`, `btn-ghost`, `surface`, `field-input`, `chip`, `chip-toggle` and
`eyebrow`. The logo is an SVG rebuild of the outlined wordmark (`shared/components/logo`). The
original artwork is in `public/brand/`.

## Next steps

- Dashboard: application tracker and charts (e.g. `ng2-charts`/Chart.js)
- Profile editing with CV upload (service methods are ready)
- Admin console for publishing opportunities
- Lesson content and graded quizzes backed by `record_quiz_attempt`
