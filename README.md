# Research Lab

A modular UX research toolkit. Each test is a plug-in TypeScript module; sessions are stored in **Supabase** Postgres with row-level security; the UI is **Next.js 14** (App Router) + Tailwind. PDF/text export runs client-side, so reports are downloaded without a backend round trip.

## What's in the box

```
app/
  (app)/                 ← protected routes (auth required)
    layout.tsx           ← topbar + active-client chip + signout
    menu/page.tsx        ← test library + recent sessions
    test/[testId]/       ← test runner
    session/[id]/        ← result detail + notes editor + export
    clients/             ← dashboard, intake, edit, per-client view
    about/page.tsx
  auth/
    login/   signup/   signout/   callback/
  globals.css
  layout.tsx             ← root layout (html/body)
  page.tsx               ← redirect to /menu or /auth/login

components/              ← topbar, client-form, test-runner, export-buttons, …
lib/
  supabase/{client,server,middleware}.ts
  tests/                 ← test plugin registry + 3 starter tests
    types.ts  registry.ts
    sus.tsx  five-second.tsx  preference.tsx
  actions/               ← server actions (clients, sessions)
  export/                ← text + PDF builders
  active-client.ts       ← cookie helper for active-client
middleware.ts            ← Supabase session refresh + auth guard
supabase/migrations/     ← schema + RLS migration

legacy-static/           ← previous static-only prototype. Safe to delete.
```

## 1. Set up Supabase

1. Sign in at <https://supabase.com> and create a new project. The free tier is plenty for development.
2. In the dashboard, open **Project Settings → API** and copy:
   - **Project URL** → `https://dmxakscwfnaqwfaskcga.supabase.co`
   - **`anon` `public` key** → `sb_publishable_t0Zjof3q7Pc3xMMqbC34Jw_GmyuXsjE`
3. Open **SQL Editor → New query** and paste the entire contents of
   `supabase/migrations/20260510000000_init.sql`. Click **Run**. This creates the `profiles`,
   `clients`, and `sessions` tables, indexes, the `client_summary` view, RLS policies, and a
   trigger that auto-creates a profile on signup.
4. (Optional) **Authentication → Providers → Email** — turn off "Confirm email" if you want
   zero-friction local testing. Leave it on for production.

If you prefer the Supabase CLI:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

## 2. Local development

```bash
cp .env.local.example .env.local
# edit .env.local with your Supabase URL and anon key

npm install
npm run dev
```

Open <http://localhost:3000>. You'll be redirected to `/auth/signup`. Create an account, then you're in.

## 3. Deploy to Vercel

1. Push this repo to GitHub.
2. Import it on <https://vercel.com>.
3. Add the two environment variables (`https://dmxakscwfnaqwfaskcga.supabase.co`, `sb_publishable_t0Zjof3q7Pc3xMMqbC34Jw_GmyuXsjE`).
4. Deploy.

The app is just a Next.js project — it'll deploy anywhere that runs Node.

## 4. How "active client" works

Test runs need to be associated with someone. The active-client UUID is stored in a cookie
(`rl_active_client`) and is set when you click **Set active** on a client. The topbar chip
shows who's active; tests you run save against that client. You can also run tests with no
active client — the session is saved unassociated.

## 5. Adding a new test

1. Create `lib/tests/your-test.tsx`:

```tsx
"use client";
import { useState } from "react";
import type { TestModule, TestComponentProps, TestSummary } from "./types";

type Config = { /* … */ };
type Result = { /* … */ };

function YourTest({ config, onComplete, onCancel }: TestComponentProps<Config, Result>) {
  // …UI…
  // when finished:
  // onComplete({ /* result data */ });
}

function summarize(result: Result): TestSummary {
  return { score: "headline string", lines: ["lines for the report"] };
}

const yourTest: TestModule<Config, Result> = {
  id: "your-test",
  title: "Your test",
  icon: "🧪",
  shortDesc: "One-line description for the menu tile.",
  tags: ["qualitative"],
  estMinutes: 5,
  defaultConfig: { /* … */ },
  Component: YourTest,
  summarize,
};

export default yourTest;
```

2. Register it in `lib/tests/registry.ts`:

```ts
import yourTest from "./your-test";
export const tests: TestModule[] = [sus, fiveSecond, preference, yourTest];
```

That's it — the test shows up on the menu, plugs into the export pipeline, and runs against the active client.

## 6. Test interface reference

| Field | Required | Description |
|---|---|---|
| `id` | yes | URL slug, used in `test_id` column |
| `title` | yes | Menu tile + report header |
| `icon` | no | Emoji on the tile |
| `shortDesc` | no | One-liner |
| `tags` | no | Badges shown on the tile |
| `estMinutes` | no | Approximate duration badge |
| `defaultConfig` | no | Object passed in as `ctx.config` |
| `Component` | yes | React component (`TestComponentProps<C, R>`) |
| `summarize(result, config)` | yes | Returns `{ score, band?, lines }` for reports |

The `Component` receives:

| Prop | Description |
|---|---|
| `config` | Defaults merged into runtime config |
| `client` | Active client `{ id, name }` or `null` |
| `onComplete(result)` | Save and navigate to session detail |
| `onCancel()` | Abort and go back |

Don't put large blobs (e.g. data URLs) in `result` — keep it small for the database. The
included 5-second and A/B tests show the pattern: store a small preview/flag instead of the
raw image.

## 7. Data &amp; privacy

- RLS policies require `owner_id = auth.uid()` for every read and write. Each researcher only
  sees their own data.
- PDF generation is client-side (`jsPDF` is dynamically imported in
  `lib/export/pdf.ts`), so it never lands in the server bundle.
- The `client_summary` view inherits RLS from `clients`.

## 8. About `legacy-static/`

The previous static-only prototype lives there. It's standalone (open `index.html` over a
local HTTP server) and is the source of truth for behaviour porting. Delete the folder
whenever you want — the Next.js app doesn't depend on it.
