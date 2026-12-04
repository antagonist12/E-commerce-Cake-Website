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

| #   | Phase                            | Scope                                                                                                                                                                                                                                                                                                                                                                   | Status      |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| 0   | Setup                            | Next.js, Tailwind, shadcn/ui, Prettier, folders, env, this plan                                                                                                                                                                                                                                                                                                         | Done        |
| 1   | Home layout                      | Navbar, footer, page background, all Home sections as static UI with placeholder data, responsive (no API calls)                                                                                                                                                                                                                                                        | In progress |
| 2   | Shop layout (dummy)              | Title, price note, product grid (2 columns mobile, 4 desktop) with placeholder data (no API calls)                                                                                                                                                                                                                                                                      | In progress |
| 3   | Product detail layout (dummy)    | `/products/[handle]`: breadcrumb, photo, size options, cake wording and greeting card, terms, sticky quantity bar, with placeholder data (no API calls)                                                                                                                                                                                                                 | In progress |
| 4   | Cart drawer layout (dummy)       | Cart panel opened from the navbar CART (right on desktop, full screen from the bottom on mobile): lines, edit quantity and notes (Edit Cart), remove, subtotal. Local cart state (`CartProvider` + `useCart()`): Add to Cart on the product page adds the line (same product, size and notes add up) and opens the panel. Placeholder starting items, no API, not saved | In progress |
| 5   | Delivery layout (dummy)          | From CHOOSE DELIVERY TIME in the cart panel: delivery date (calendar, no past days), time slot, phone number (checked), PROCEED TO CHECKOUT (goes to Login). Local state (`DeliveryProvider` + `useDelivery()`), placeholder time slots, no API                                                                                                                         | In progress |
| 6   | Login + Register layout (dummy)  | `/login` and `/register` pages (logo-only header), opened from PROCEED TO CHECKOUT: fields from Figma, checks in the browser (required, email format, password rules), submit disabled until valid, no API call yet                                                                                                                                                     | In progress |
| 7   | Home + Shop + Product detail API | `config/api.ts`, thin `apiFetch` with retry on 429, services for Home, Shop and Product detail, fetch in server components with cache                                                                                                                                                                                                                                   | Todo        |
| 8   | Cart state (API)                 | Sync the local cart with the API cart, keep it between visits                                                                                                                                                                                                                                                                                                           | Todo        |
| 9   | Auth                             | Send Login and Register to the API, keep the session, show API errors                                                                                                                                                                                                                                                                                                   | Todo        |
| 10  | Delivery + checkout              | Delivery time slots from the API, address, order summary, checkout                                                                                                                                                                                                                                                                                                      | Todo        |
| 11  | Polish                           | Accessibility, loading and empty states, final responsive check                                                                                                                                                                                                                                                                                                         | Todo        |
| 12  | Deploy + README                  | Deploy, README with setup and decisions                                                                                                                                                                                                                                                                                                                                 | Todo        |

## Decisions

- **Prices are numbers in thousands of rupiah**, as the design shows them (`900` = IDR 900,000). They are stored as numbers (`1100`) and formatted only when shown, with `formatPrice` (`"1.100"`).
- **Dummy data** (products, starting cart) lives in `src/lib/mock/`. The API phase swaps those imports for API calls.
- **Group Order and FAQ** are placeholder links only. No pages behind them. **Account** goes to `/login`.
- **"Out of stock"** means the product variant has `availableForSale: false`.
- **Rate limit:** the API is strict (about 3 requests per 1 to 10 seconds). The API client in phase 7 must handle this (caching, retry with backoff on 429).
- **Workflow:** one GitHub issue, one branch (e.g. `feat/1-home-layout`). Banyu builds and leaves the changes uncommitted, Sekar reviews, then Adit reviews. Adit commits, rebases and merges.
- **Figma is the reference, not a pixel-perfect spec.** Desktop follows it closely; smaller screens are made responsive by us.
- **Design tokens** (colors, fonts) live in `src/app/globals.css`. Full Figma reference (typography, layout) is in `docs/DESIGN.md`.
