# Oshap v2 plan

**Status:** agreed plan, no build work started
**Last updated:** 2026-12-08
**Source:** the Oshap v2 PRD (product definition draft, version 2.0)

This document is the plan for Oshap v2. It records the decisions that the product owner made, compares the PRD with the current frontend, and splits the work into phases.

## What v2 is

Oshap v2 is a restaurant platform with three layers:

1. Oshap Menu: a free digital menu, with free ordering, payment, and kitchen board.
2. Oshap AI Waiter: a paid AI assistant that answers guest questions about the menu and suggests dishes.
3. Oshap Restaurant Intelligence: a paid AI copilot that answers owner and manager questions about sales, profit, and stock.

The target customers are medium and large restaurants with enough dine-in guests each month to justify a paid product.

## How v2 relates to v1

v2 replaces v1. Its rules override the older rules in `AGENTS.md`, `CLAUDE.md`, and `docs/plans.md` for all v2 work.

v1 keeps working while the team builds v2. v2 lives in the same four apps (`customer`, `admin`, `platform`, `site`) and `packages/shared`. The v2 screens stay switched off until launch. Phase 0 chooses the switch.

The v1 plans (Lite, Standard, Pro) stay with v1. [`docs/plans.md`](plans.md) still describes them.

## Who does the work

The product owner owns design and the frontend. Each phase below lists two kinds of work:

- Frontend work: screens, types, hooks, mock data, and [`docs/openapi.yaml`](openapi.yaml).
- Backend asks: work for the backend team, in the separate FastAPI repo.

The frontend can build every screen against the mock in `packages/shared/src/api/mock.ts` before the backend is ready.

## Decisions

The product owner made these decisions on 2026-12-08.

| Topic | Decision |
|---|---|
| Free product | The menu, ordering, payment, and the kitchen board are free. |
| Paid product | Menu facts, the AI Waiter, languages, menu intelligence, and the ops copilot are paid. |
| Feature gating | v2 plans differ by features, not only by size. This replaces the v1 rule "capacity, not capability". |
| Sign-up | Any restaurant can sign itself up. |
| AI Waiter access | Any guest who scans the QR code can use the AI Waiter, up to a limit. |
| AI Waiter limit | 30 messages for each guest session at the start. The limit is a setting, so the team can change it later. |
| Chat logs | Oshap keeps the chat log for each guest session. |
| Allergy and calorie facts | The restaurant owner or a manager must approve each fact before the AI uses it. Guests always see a disclaimer. |
| POS systems | Oshap takes the order from the guest and sends it into the POS. The POS is the official record of money and sales. Oshap keeps its own copy for the guest screen and the AI. |

A POS (point of sale) is the till system that a restaurant already uses.

## Plans

| | Free | Regular | Premium |
|---|---|---|---|
| Price | ₦0 | ₦30,000 a month | ₦40,000 a month |
| Menu items | Unlimited | Unlimited | Unlimited |
| Orders each month | 5,000 | Unlimited | Unlimited |
| Locations | 1 | 1 | Unlimited |
| Staff | One shared login, plus a PIN on each device | Up to 4 accounts | Unlimited, with staff management |
| Menu, QR codes, tables, branding | Yes | Yes | Yes |
| Ordering, payment, kitchen board | Yes | Yes | Yes |
| Basic reports: dashboard, history, Z-report | Yes | Yes | Yes |
| Menu facts: allergens, calories, diet | No | Yes | Yes |
| AI Waiter for guests | No | Yes | Yes |
| Other languages | No | Yes | Yes |
| Menu intelligence: promotions, menus by time of day | No | Yes | Yes |
| Stock and ingredients | No | Yes | Yes |
| Ops copilot | No | No | Yes |
| Group reports across branches | No | No | Yes |

The annual price is ten months of the monthly price, the same rule as v1: ₦300,000 for Regular and ₦400,000 for Premium. The code keeps money in kobo, so the monthly prices are `3_000_000` and `4_000_000`.

## The current frontend

The frontend today has these parts:

- Customer app: menu, checkout, pay, and orders, plus a "call waiter" button. Every link needs a table. If the link has no table, `apps/customer/src/App.tsx` uses `T1`.
- Admin app: dashboard, kitchen, history, menu, inventory, analytics, group analytics, Z-report, audit, and notifications. Settings has general, bank, tables (QR codes), branding, staff, and branches.
- Platform app: the Oshap team creates each restaurant at `/platform/restaurants`. Restaurants cannot sign themselves up.
- Site: a sales page that sells Lite, Standard, and Pro.
- Data: a dish has a name, price, category (plain text), description, image, availability, stock, and options (modifiers). Ingredients have a cost for each unit, and dishes have recipes for stock. No dish has allergen, diet, calorie, or spice fields. No app has translations.

## Gap analysis

| PRD part | Exists today | Changes | New | Files and endpoints |
|---|---|---|---|---|
| A. Free menu | Menu editing, image upload, CSV import and export, availability, branding, QR codes for each table | Show sold-out dishes to guests. `GET /menu` is described as a list of available items. Categories become records, so owners can reorder them. | Self-serve sign-up, a direct menu link with no table, tags, portion size, currency | `apps/admin/src/routes/menu.tsx`, `apps/customer/src/routes/menu.tsx`, `apps/customer/src/App.tsx`, `packages/shared/src/api/menu.ts`, `GET /menu`, `/admin/menu*`, new `POST /auth/signup` (proposed) |
| B. AI Waiter | Call waiter (`/table/{id}/call-waiter`, `CallWaiterFab`, push alerts to staff), Oshap ordering | Recipes serve stock today. Guests need a separate set of approved menu facts. | Allergen, diet, calorie, spice, and preparation fields. An approval step. A chat screen. A chat endpoint. Chat logs. | `MenuItem` in `packages/shared/src/types/index.ts`, new `packages/shared/src/api/ai.ts`, new AI Waiter hook, `apps/customer/src/components/`, new `POST /ai/waiter/chat` (proposed) |
| C. Menu intelligence | Modifier groups (portion sizes, add-ons), branches, popular dishes in analytics, ingredient cost | None | Promotions, bundles, offers with an end time, menus by time of day, a price for each branch, dish performance | `/admin/modifier-groups*`, `/admin/branches*`, `/admin/analytics`, new `/admin/promotions` (proposed) |
| D. Ops copilot | Analytics, group analytics, Z-report, stock alerts, stock movements | The existing reports become the sources that the copilot reads. The copilot calculates figures from them. It does not guess. | A copilot screen and a read-only copilot endpoint | `apps/admin/src/routes/analytics.tsx`, `packages/shared/src/api/admin.ts`, `packages/shared/src/api/ingredients.ts`, new `POST /admin/ai/copilot` (proposed) |
| Integrations | CSV import with `external_id` | None | A list of connections, a sync status, and the official source for each type of data | new `apps/admin/src/routes/settings/integrations.tsx`, new `/admin/integrations*` (proposed) |
| Languages | None | All screen text is in the code | A translation library, and translations for each dish name and description | All four apps, `MenuItem` |
| Plans | `packages/shared/src/utils/tiers.ts`, `docs/plans.md`, site pricing, platform plan picker | The list of plans | Free, Regular, and Premium. Feature checks for each plan. | `tiers.ts`, `SubscriptionTier`, `apps/site/src/LandingPage.tsx`, `apps/platform/src/routes/subscriptions.tsx`, `apps/platform/src/routes/restaurant-new.tsx` |

All new screens must follow DS v3 and [`docs/color-usage.md`](color-usage.md).

## Phases

### Phase 0: Setup

Frontend work:

- Choose the switch that hides v2 screens until launch.
- Add Free, Regular, and Premium to `SubscriptionTier` and `tiers.ts`.
- Add one feature check for each plan, and an upgrade prompt for features that a plan does not include.
- Show usage against the order and staff limits, for example "4,100 of 5,000 orders this month".

Backend asks: the three new plans, and the feature checks for each plan.

### Phase 1: Free product

Frontend work:

- Sign-up screens.
- A direct menu link with no table.
- Sold-out dishes stay visible and cannot be ordered.
- Categories that owners can reorder.
- Tags and portion size on each dish.
- New copy and pricing on the site.

Backend asks: a sign-up endpoint, a link name for each restaurant, category records, and a menu endpoint that also returns sold-out dishes.

Open question: which sign-up details are required?

### Phase 2: Menu facts (paid)

Frontend work:

- An admin page for allergens, diet, calories, spice, and preparation.
- An approve button that records who approved each fact, and when.
- The guest disclaimer.
- Dish data that can hold translations later.

Backend asks: the new fields, and an approval record. The audit log (`/admin/audit-logs`) already exists.

Open question: how do restaurants enter calorie and recipe data?

### Phase 3: AI Waiter (paid)

Frontend work:

- A chat sheet in the customer app.
- A message when a guest reaches the limit, with a button to call a waiter.
- The disclaimer on each allergy or calorie answer.
- An admin view of the chat logs.

Backend asks: a chat endpoint, the AI model, the limit for each session, and chat logs for each session.

Open questions: Does the first release use text chat only? Can guests order through the AI in the first release?

### Phase 4: Menu intelligence (paid)

Frontend work: screens for promotions, bundles, menus by time of day, a price for each branch, and dish performance.

Backend asks: endpoints for each of these.

Depends on: Phase 1.

### Phase 5: Ops copilot and integrations

Frontend work:

- A read-only copilot screen for Premium, built on the reports that exist today.
- Integration settings.

Backend asks: a copilot endpoint, then the first POS connection.

The copilot can start after Phase 0, because the reports already exist. The POS work follows the decision on POS systems above.

Open questions: Which POS does Oshap connect first? How does availability sync with the POS? Which questions does the copilot answer first?

### Phase 6: Expansion

Frontend work: Hausa, Igbo, and Yoruba, and AI actions that change data, with permissions and a confirm step.

Backend asks: translations, and permissions for each action.

Open question: who can approve AI actions?

## Open questions

- What happens when a Free restaurant passes 5,000 orders in a month? In v1, `docs/plans.md` says that a limit must never stop a guest from ordering during service. v2 has no decision yet.
- What happens to staff accounts when a Premium restaurant moves down to Regular with more than 4 staff?
- The questions for each phase, listed above.
