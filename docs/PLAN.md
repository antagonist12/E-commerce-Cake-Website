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
  screens/             one folder per page: HomeScreen/HomeScreen.tsx composes components
  components/          one folder per component: ProductCard/ProductCard.tsx (+ .styles.ts)
    ui/                shadcn/ui primitives (generated, edit with care)
  lib/
    api/               API client, response types, error handling
    utils/             small shared helpers (cn, defineStyles, formatting)
  config/              app-wide constants (env, site info)
docs/                  plan, decisions, design reference, code conventions
```

Code rules (folder per component, `.styles.ts`, thin `page.tsx`, tokens only):
see [CONVENTIONS.md](CONVENTIONS.md). Design values: see [DESIGN.md](DESIGN.md).

## Phases

| #   | Phase                    | Scope                                                                           | Status |
| --- | ------------------------ | ------------------------------------------------------------------------------- | ------ |
| 0   | Setup                    | Next.js, Tailwind, shadcn/ui, Prettier, folders, env, this plan                 | Done   |
| 1   | Foundation: API + layout | API client with rate-limit handling, types, errors, header, footer, root layout | Todo   |
| 2   | Home                     | Home page sections from Figma                                                   | Todo   |
| 3   | Shop                     | Product listing, filters, sorting, pagination                                   | Todo   |
| 4   | Product detail           | Gallery, variants, quantity, add to cart                                        | Todo   |
| 5   | Cart drawer              | Sheet-based cart, update and remove items, totals                               | Todo   |
| 6   | Auth                     | Login, register, session handling                                               | Todo   |
| 7   | Delivery + checkout      | Delivery date and time, address, order summary, checkout                        | Todo   |
| 8   | Polish                   | Mobile and tablet layouts, accessibility, loading and empty states              | Todo   |
| 9   | Deploy + README          | Deploy, README with setup and decisions                                         | Todo   |

## Decisions

- **Prices are shown exactly as in the design.** A value like "900" means thousands of rupiah; we do not reformat it.
- **Group Order, FAQ and Account** are placeholder links only. No pages behind them.
- **"Out of stock"** means the product variant has `availableForSale: false`.
- **Rate limit:** the API is strict (about 3 requests per 1 to 10 seconds). The API client in phase 1 must handle this (caching, retry with backoff on 429).
- **GitHub repo** is created after the phases are done. Until then, git is local only.
- **Design tokens** (colors, fonts) live in `src/app/globals.css`. Full Figma reference (typography, layout) is in `docs/DESIGN.md`.
