# Antikode Cake Shop: Plan

Frontend developer test for Antikode: a cake e-commerce site.

- Requirement: https://fcn.sg.larksuite.com/docx/WUeXdmjsbogSSqxfKoXllKlUgeg
- API docs: https://api-natron.antikode.dev/docs (base URL `https://api-natron.antikode.dev/api`)
- Design: Figma "AK - Developer Test"
- Deadline: Sunday 6 Dec 2026. Target ready: Friday 4 Dec 2026.

## Stack

Next.js (App Router, >= 15), TypeScript, Tailwind CSS, shadcn/ui (Radix base), Prettier.

## Folder structure

```
src/
  app/                 routes (pages and layouts)
  screens/             one folder per page: HomeScreen/HomeScreen.tsx holds the page and its sections
  components/          shared components only: ProductCard/ProductCard.tsx (+ .styles.ts)
    ui/                shadcn/ui primitives (generated, edit with care)
  lib/
    api/               API client, response types, error handling
    utils/             small shared helpers (cn, defineStyles, formatting)
  config/              site-wide data (site.ts: nav links, footer, copyright)
docs/                  plan, decisions, design reference, code conventions
```

Code rules (what goes where, `.styles.ts`, thin `page.tsx`, tokens only):
see [CONVENTIONS.md](CONVENTIONS.md). Design values: see [DESIGN.md](DESIGN.md).

## Phases

The phase number matches the branch number (`feat/1-ui-layout`, `feat/2-products-api`, ...).

| #   | Phase                   | Scope                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Status      |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| 0   | Setup                   | Next.js, Tailwind, shadcn/ui, Prettier, folders, env, this plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Done        |
| 1   | UI layout (dummy)       | All pages as UI with placeholder data, responsive, no API calls: Home; Shop grid; Product detail (`/products/[handle]`: size options, cake wording and greeting card, terms, sticky quantity bar); Cart drawer with Edit Cart (local `CartProvider` + `useCart()`); Delivery (date, time slot, phone, local `DeliveryProvider` + `useDelivery()`); Login + Register (browser checks, no API). Branch `feat/1-ui-layout`, merged in PR #2                                                                                                               | Done        |
| 2   | Products API (issue #3) | Step by step. Step 1 (done): `lib/api/` (`apiFetch`, `getProducts` cached with `"use cache"`), Home "Our Signature Cakes" from the API with a loading skeleton and an error popup (`ApiErrorDialog`). Step 2 (done): Shop grid from the API (same skeleton + popup pattern, demo badges and Surabaya note hardcoded until the API has the fields). Step 3 (done): Product detail from the API (`getProduct(handle)`, skeleton, error popup, not-found page, Out of Stock, products without sizes; demo labels per handle in `lib/mock/demo-labels.ts`) | In progress |
| 3   | Cart state (API)        | Sync the local cart with the API cart, keep it between visits                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Todo        |
| 4   | Auth                    | Send Login and Register to the API, keep the session, show API errors                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Todo        |
| 5   | Delivery + checkout     | Delivery time slots from the API, address, order summary, checkout                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Todo        |
| 6   | Polish                  | Accessibility, loading and empty states, final responsive check                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Todo        |
| 7   | Deploy + README         | Deploy, README with setup and decisions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Todo        |

## Decisions

- **Prices are numbers in thousands of rupiah**, as the design shows them (`900` = IDR 900,000). They are stored as numbers (`1100`) and formatted only when shown, with `formatPrice` (`"1.100"`).
- **Dummy data** (starting cart, delivery time slots, demo badges/notes) lives in `src/lib/mock/`. Home, Shop and Product detail get their products from the API; cart and delivery move over in later phases.
- **Group Order and FAQ** are placeholder links only. No pages behind them. **Account** goes to `/login`.
- **"Out of stock"** means the product variant has `availableForSale: false`.
- **Rate limit:** the API is strict (about 3 requests per 1 to 10 seconds). Handled with caching (`"use cache"` + `cacheLife("hours")` in `lib/api/products/products.ts`), not with automatic retries: on an error (429 included) the section shows a popup with TRY AGAIN.
- **Workflow:** one GitHub issue, one branch (e.g. `feat/2-products-api`). Banyu builds and leaves the changes uncommitted, Sekar reviews, then Adit reviews. Adit commits, rebases and merges.
- **Figma is the reference, not a pixel-perfect spec.** Desktop follows it closely; smaller screens are made responsive by us.
- **Design tokens** (colors, fonts) live in `src/app/globals.css`. Full Figma reference (typography, layout) is in `docs/DESIGN.md`.
