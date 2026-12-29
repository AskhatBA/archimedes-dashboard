# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start Vite dev server with HMR
- `npm run build` — type-check (`tsc -b`) then produce a production bundle in `dist/`
- `npm run lint` — run ESLint over the repo
- `npm run preview` — serve the built bundle locally

There is no test runner configured yet.

## Purpose

This is an **analytics / admin dashboard** for a separate mobile application. It reads from an existing backend; this codebase is the web frontend only. Data visualization (charts, diagrams, tables) is a primary concern, so `recharts` and `@tanstack/react-table` are first-class dependencies.

## Architecture

The codebase follows a **modular layered architecture** with strict directional dependencies. Layers import only downward:

```
screens → modules → shared / api
```

- **`src/api/`** — `axiosInstance` (base URL from `VITE_API_BASE_URL`) with a request interceptor that injects `Bearer <token>` from `localStorage`. All HTTP calls go through this instance.
- **`src/app/`** — composition root only. `providers/` wires `QueryClientProvider` + `BrowserRouter`; `router/` declares routes and the `Protected` wrapper that gates routes on the zustand auth store. `main.tsx` mounts `<App />` from here.
- **`src/modules/<feature>/`** — self-contained feature units. Each module follows this convention (not every folder is required, but the names are fixed when present):
  - `components/` — feature-internal React components
  - `hooks/` — react-query hooks and other feature hooks
  - `forms/` — formik form definitions + yup schemas
  - `context/` — feature-scoped React contexts
  - `data.ts` — static/mock data and constants
  - `types.ts` — feature types
  - `index.tsx` — the module's public entry component (what screens import)
- **`src/screens/<screen>/`** — route-level views. Convention: a `ui/<screen-name>-screen.tsx` file plus an `index.ts` barrel that re-exports it. Screens compose modules; they should stay thin.
- **`src/shared/`** — cross-feature primitives: `config/env.ts` (typed env access), `lib/` (`queryClient`, `useAuthStore`), plus `ui/`, `hooks/`, `types/` for shared building blocks.

### Why this matters

- A screen pulls a module's public surface via its `index.*` barrel — do **not** reach into a module's `components/` or `hooks/` from outside the module.
- Modules must not import from `screens/` or from sibling modules. If two modules need to share something, lift it into `shared/`.
- New features → add a module under `src/modules/`, expose a single component from its `index.tsx`, then mount it from a screen.

### Data & auth flow

- All server state goes through `@tanstack/react-query`. The shared client is at `src/shared/lib/query-client.ts` (60s `staleTime`, `refetchOnWindowFocus: false`, `retry: 1`).
- All HTTP requests use `axiosInstance` from `src/api/`. Don't import `axios` directly — go through the instance so the auth interceptor applies.
- Auth state is held in `useAuthStore` (zustand + `persist` middleware, key `auth-store`): `token`, `refreshToken` and the signed-in `user`.
- `src/modules/auth` posts email and password to `POST /auth/admin/login` for `ADMIN` and `ACCOUNTANT` accounts. `Protected` verifies the session against `GET /auth/admin/me` and restricts accountants to `/payments`. The sidebar uses the verified role supplied by the router.
- `axiosInstance` clears the session on 401 or 403, except for the login request. Staff accounts are provisioned on the backend with `npm run db:create-admin` or `npm run db:create-accountant`.
- Forms use `formik` + `yup`. See `src/screens/sign-in/ui/sign-in-screen.tsx` for the canonical pattern.

### Overview module

`src/modules/dashboard` is the "Обзор" page. One request, `GET /stats/overview?days=7|30|90`,
feeds all of it; it refetches every minute, because the page is often left open as a monitor.

- The row above the period switch (`Totals`) is the platform as a whole — patients, bookings,
  refund claims, all-time, plus today's visits — and never follows the period.
- The period switch scopes the four KPI cards and the two daily charts. "Требует внимания" and
  "Ближайшие приёмы" are about now and ignore it, except "Оплачено, но не оформлено", which the
  backend counts within the period because that flag is never cleared.
- The backend leaves out what the account has no access to: `revenue` is `null` without
  `PAYMENTS` (no money card, no chart) and `attention` holds only the queues of the account's
  modules. An empty `attention` means no queue is theirs, so the card is hidden; queues that are
  all at zero mean "всё разобрано".
- A queue's wording, icon and page are in `ATTENTION` (`constants.ts`). Refunds for cancelled
  visits and failed fiscal receipts have no page here, so those rows are not links.
- Chart colours are the `--overview-*` variables in `dashboard.module.css`, set separately for
  each theme and checked for colour-blind separation. The revenue legend carries the sums, so no
  figure depends on telling the colours apart.

### Check-ups module

`src/modules/checkups` is the catalogue editor for the mobile app's check-up tab. It is the
first module with write access, so it sets the pattern: one `useQuery` for the listing plus
`useMutation` hooks that all invalidate the same `['checkups']` key, so the table never shows
a row the server has already changed.

- The listing reads `GET /checkups/admin`, which — unlike the app-facing `GET /checkups` —
  also returns unpublished entries. Every write endpoint (`POST /checkups/admin`,
  `PATCH /checkups/admin/:id`, `DELETE /checkups/admin/:id`) is role-gated to `ADMIN` on the
  backend and audited there.
- Publishing is a `isActive` flag, not a delete: the row switch flips it with a `PATCH`, and
  the delete modal says so, because an unpublished check-up keeps working for anything that
  already links to it while a deleted one does not.
- `code` is a slug the backend enforces as unique — a collision comes back as `409`
  `CHECKUP_CODE_TAKEN`. `resolveCheckupErrorMessage` (in `data.ts`) turns that, and
  express-validator's `errors` array, into the message shown in the form.
- Services are edited as free text, one per line; `parseServices` also splits on `;` so a
  cell from the clinic's price list can be pasted in as-is.

### Paid-programs orders module

`src/modules/program-orders` is the operator queue for what patients buy on the mobile
app's paid-programs screen. Unlike the check-ups module it is not a catalogue editor: an
order is created by the backend when a payment settles, so the dashboard can move it
along but never create or delete one.

- The listing reads `GET /program-orders/admin` — paginated and filtered server-side
  (status, category, date range, and a search that matches patient name / IIN / phone or
  a program title inside the order). `totalAmount` covers the whole filtered set, not the
  visible page, which is what the summary tiles show.
- The "Ждут обработки" tile is a *separate* query pinned to `status=NEW` with `limit=1`,
  read only for its `total`: it is the queue an operator works down, so narrowing the
  table must not change it.
- `PATCH /program-orders/admin/:id` is the only write, and only `status` and `comment`
  go through it — amounts and the programs in an order belong to the payment behind it
  and are immutable by design. The mutation invalidates the whole `['program-orders']`
  key so the table and the counter both follow.
- The details drawer's editor is mounted under `key={order.id}` so its local state is
  rebuilt per order — otherwise a half-typed note would follow the admin to the next row.

The same orders can also be worked as a Trello-style board (`ProgramOrdersBoard`), one
column per status; the table stays the default and a segmented control switches between
them. Only the visible view fetches.

- The board reads one page **per column** (`useProgramOrdersBoard` → `useQueries`), because
  the listing endpoint has no grouping mode. Each column keeps its own `limit`, so
  "Показать ещё" reloads that column alone.
- The status filter is hidden on the board — the columns are the statuses, so filtering by
  one would only hide the other three.
- Dragging a card writes `status` through the same `PATCH`. The move is applied
  **optimistically inside the cached column pages** (`onMutate`), never as a second piece
  of state layered over them: an overlay can show the same order in its old column and its
  new one at once, and two cards sharing a React key knock the moved one out of dnd-kit's
  draggable registry — after which that card can never be dragged again. `onMutate` also
  cancels in-flight column fetches, so the refetch from the previous drop cannot land on
  top of the next one.
- A drop fires a trailing `click` on whatever sits under the cursor. The board swallows
  exactly that one: a flag raised on drop and lowered by the next `pointerdown`, so a click
  the admin actually made — which always follows a press — still opens the drawer.

### Appointments module

`src/modules/appointments` is the clinic-wide list of visits patients booked in the
mobile app. It is read-only: the appointment itself lives in MIS, so the dashboard shows
what was booked and the ids needed to find it there, and never mutates it — there is no
mutation hook in this module by design.

- The listing reads `GET /appointments/admin` — paginated and filtered server-side
  (status, telemedicine flag, payment, day range, and a search that matches patient name /
  IIN / phone, or a MIS appointment / patient / doctor id pasted in whole).
- The "Оплата" column says whether the visit was paid for by card. A paid visit carries
  its `payment` — amount, status, and the FreedomPay `pgPaymentId` the drawer shows so an
  operator can find the transaction in the merchant cabinet; `payment: null` is a visit
  booked through an insurance programme, where the insurer paid and there is no
  transaction of ours. `isPaid` is narrower than `payment !== null` — it also requires the
  payment to have succeeded — so a row with a payment that is *not* `SUCCESS` is rendered
  as the discrepancy it is rather than as a paid visit.
- `doctorName`, `doctorSpecialty` and `doctorBranch` are resolved from MIS per request and
  come back `null` when MIS is down, so every render falls back to `doctorId`.
- The patient columns describe the **account** that booked the visit. A visit booked for a
  relative carries `isForFamilyMember`, shown as a badge — the name on the row is the
  account owner's, not the person being seen.
- The two right-hand tiles ("Сегодня", "Предстоящие") are separate queries with
  `limit=1`, read only for their `total`: they answer what the clinic has on today, so
  narrowing the table must not change them.
- Day filters are sent as `YYYY-MM-DD` and the backend reads them as clinic days
  (Asia/Almaty), which is why an evening slot stays inside a range that ends on its date.

### Patients module

`src/modules/patients` lists every patient profile (`GET /patient/admin/patients`, paginated
and filtered server-side) and is also where an admin corrects or removes one. Both writes
invalidate the whole `['patients']` key, since every page/filter combination is cached
separately.

- The edit drawer changes only **ФИО and ИИН**, and sends only the fields that actually
  changed. The phone is shown disabled: it is the patient's login, and the backend refuses to
  change it. Typing an IIN strips everything but digits.
- A changed IIN re-links the profile to its MIS patient on the backend, so the drawer warns
  about it before saving. An IIN MIS does not know (or MIS being down) comes back as
  `MIS_PATIENT_NOT_FOUND`, a duplicate as `PATIENT_IIN_TAKEN` / `PATIENT_MIS_PATIENT_TAKEN`;
  `resolvePatientErrorMessage` (in `data.ts`) turns those into the message in the form.
- Deleting removes the **profile only**. The account behind it — phone, appointments,
  payments, orders — stays, and the person can sign in and fill in a profile again; the
  delete modal says so, because "удалить пациента" otherwise reads as deleting the account.

- Clicking a row opens the **patient card** (`PatientCardDrawer`): the profile as stored,
  edit/delete buttons, and every policy the insurer holds for the patient, read live from
  `GET /patient/admin/patients/:id/insurance-programs` (the insurer's `/v3/client/programs`).
  That query is keyed under `['patients', id, 'insurance-programs']`, so an IIN edit — which
  makes it another person at the insurer — drops it with the rest of `['patients']`.
  `isInsured: false` is the insurer not knowing the IIN (no policy), while a 502
  `INSURANCE_UNAVAILABLE` is an outage and is shown as an error with a retry, never as "нет
  страховки". "Действует / Истёк" is judged from the policy dates; the insurer's own
  `status` is free text and is shown beside it as is.

### Medical-account module

`src/modules/med-account` is both halves of the "медсчёт" feature behind one segmented
control, because they are two sides of the same thing and neither fills a screen alone.
Only the visible view fetches, so switching does not keep both listings warm.

**Суммы пополнения** is a catalogue editor built exactly like `checkups`: one `useQuery`
for `GET /med-account/options/admin` (which, unlike the app-facing `GET
/med-account/options`, includes unpublished rows) plus mutations that all invalidate
`['med-account-options']`. Publishing is an `isActive` flag rather than a delete, and
`amount` is unique on the backend — a collision comes back as `409`
`MED_ACCOUNT_OPTION_AMOUNT_TAKEN`, which `resolveMedAccountErrorMessage` turns into the
message shown in the form. Deleting an amount does **not** touch the top-ups bought at it:
they snapshot their own amount, which is what the delete modal says.

**Пополнения** is an operator queue, not an editor: a top-up is created by the backend when
a payment settles, so the dashboard moves it along but never creates or deletes one.

- The listing reads `GET /med-account/topups/admin` — paginated and filtered server-side
  (status, and a search matching patient name / IIN / phone). `totalAmount` covers the
  whole filtered set, which is what the summary tile shows.
- The "Ждут зачисления" tile is a *separate* query pinned to `status=PENDING` with
  `limit=1`, read only for its `total`: it is the queue an operator works down, so
  narrowing the table must not change it.
- `PATCH /med-account/topups/admin/:id` is the only write, and only `status` and `comment`
  go through it — the amount belongs to the payment behind the top-up.
- The details drawer's editor is mounted under `key={topup.id}` so its local state is
  rebuilt per row — otherwise a half-typed note would follow the operator to the next one.

Why the queue exists at all: the medical account lives in the **insurer's** system and
their API has no endpoint to credit it yet, so `CREDITED` means a human has posted the
money there. A row with no `beneficiaryId` is badged "без ID" — MIS did not resolve the
patient when the payment settled, and there is nothing for the insurer's system to be
credited against until someone looks it up.

## Conventions

- **Path alias**: `@/` resolves to `src/` (configured in both `vite.config.ts` and `tsconfig.app.json`). Prefer `@/modules/foo` over deep relative paths.
- **File naming**: kebab-case for files and folders (`metrics-chart.tsx`, `use-metrics.ts`, `sign-in-screen.tsx`).
- **Dates**: use `dayjs` — already a dependency.
- **UI is Mantine** (`@mantine/core`, `@mantine/hooks`, `@tabler/icons-react`), wired in `app/providers`. Build screens from Mantine primitives and its `theme` (`shared/lib/theme.ts`) rather than hand-rolled CSS; inline `style={{}}` is for one-off layout touches only.
- **TypeScript** is strict-ish: `noUnusedLocals`, `noUnusedParameters`, and `verbatimModuleSyntax` are on. Use `import type` for type-only imports.
