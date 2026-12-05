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
| 2   | Products API (issue #3) | Step by step. Step 1 (done): `lib/api/` (`apiFetch`, `getProducts` cached with `"use cache"`), Home "Our Signature Cakes" from the API with a loading skeleton and an error popup (`ApiErrorDialog`). Step 2 (done): Shop grid from the API (same skeleton + popup pattern, demo badges and Surabaya note hardcoded until the API has the fields). Step 3 (done): Product detail from the API (`getProduct(handle)`, skeleton, error popup, not-found page, Out of Stock, products without sizes; demo labels per handle in `lib/mock/demo-labels.ts`) | Done        |
| 3   | Cart API (issue #5)     | Cart from the Natron cart API (`lib/api/cart`): create / add / get / update / remove, `cartId` kept in localStorage, toast "Item added to cart" (shadcn sonner), empty cart state, error popup. Branch `feat/3-cart-api`, merged in PR #6                                                                                                                                                                                                                                                                                                              | Done        |
| 4   | Auth (issue #7)         | Login and Register to the API (`lib/api/auth`), token in a cookie (`AuthProvider` + `useAuth()`), field and login errors in the forms (server errors as a popup since Phase 6), `?redirect=` after login, navbar name with a Logout menu (shadcn dropdown-menu; full name since Phase 6), logout toast. Branch `feat/4-auth`, merged in PR #8                                                                                                                                                                                                          | Done        |
| 5   | Checkout (issue #9)     | PROCEED TO CHECKOUT places the order: `updateCartBuyerIdentity` then POST /checkout (`lib/api/checkout`), in `CheckoutProvider` + `useCheckout()`. Success toast, cart and delivery cleared. Field errors under the fields; other errors in a popup with CLOSE (since Phase 6); 401 → toast, logout, Login again. Phone digits only with auto dashes (9 to 13 digits). Logged out → Login with `?redirect=`, then checkout carries on by itself (sessionStorage). Panel locked while it runs. Branch `feat/5-checkout`, merged in PR #10               | Done        |
| 6   | Refactor (issue #11)    | Home shows 4 products (4 columns on desktop); one error-text source (`getApiErrorDetails` with `display`), server errors as a popup on Login/Register/checkout, 429 text back; products cache on (`cacheLife({ stale: 30, revalidate: 30, expire: 600 })`); `currencyCode` from the API; debug code kept (dev only) + `DEBUG_API=` in `.env.example`; light/dark mode (`next-themes`, navbar switch). Branch `6-refactor`                                                                                                                              | In progress |
| 7   | Polish (issue #13)      | Accessibility (skip link, focus ring on every surface, focus back to the opener after the cart panel, one h1 per page, AA text contrast), empty states (Home, Shop), global 404 page, tab icon. Responsive check 375 / 768 / 1024 / 1440. Branch `7-polish`                                                                                                                                                                                                                                                                                            | In progress |
| 8   | Deploy + README         | Deploy, README with setup and decisions. README must say: a customer's cart only comes back in the same browser (kept in localStorage; the API has no "get the cart of a customer")                                                                                                                                                                                                                                                                                                                                                                    | Todo        |

## Decisions

- **Prices are numbers in thousands of rupiah**, as the design shows them (`900` = IDR 900,000). They are stored as numbers (`1100`) and formatted only when shown, with `formatPrice` (`"1.100"`). The currency comes from the API (`currencyCode`, fallback "IDR").
- **Dummy data** (delivery time slots, demo badges/notes) lives in `src/lib/mock/`. Products and the cart come from the API; delivery moves over in a later phase.
- **Group Order and FAQ** are placeholder links only. No pages behind them. **Account** goes to `/login`.
- **"Out of stock"** means the product variant has `availableForSale: false`.
- **Rate limit:** the API is strict (about 3 requests per 1 to 10 seconds). Handled with caching (`"use cache"` + `cacheLife({ stale: 30, revalidate: 30, expire: 600 })` in `lib/api/products/products.ts`), not with automatic retries: on an error (429 included) the section shows a popup with TRY AGAIN.
- **Workflow:** one GitHub issue, one branch (e.g. `feat/2-products-api`). Banyu builds and leaves the changes uncommitted, Sekar reviews, then Adit reviews. Adit commits, rebases and merges.
- **Figma is the reference, not a pixel-perfect spec.** Desktop follows it closely; smaller screens are made responsive by us.
- **Design tokens** (colors, fonts) live in `src/app/globals.css`. Full Figma reference (typography, layout) is in `docs/DESIGN.md`.
