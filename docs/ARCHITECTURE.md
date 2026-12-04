# Architecture

How the project is organized, how a page is rendered, and how data moves through the app.
For code style rules see [CONVENTIONS.md](CONVENTIONS.md). For design values see [DESIGN.md](DESIGN.md).

## 1. Folder map

```
antikode-cake-shop/
├─ docs/                      team documents
│   ├─ PLAN.md                  phases and decisions
│   ├─ CONVENTIONS.md           how to write code here
│   ├─ DESIGN.md                values from Figma + decisions outside Figma
│   └─ ARCHITECTURE.md          this file
├─ public/images/             static images, served at "/images/..."
│
└─ src/
   ├─ app/                    ROUTING: folder = URL
   │   ├─ layout.tsx            frame for every page: fonts, providers, Navbar, Footer, CartDrawer
   │   ├─ globals.css           design tokens (colors, fonts) + Tailwind
   │   ├─ page.tsx              /                  → <HomeScreen />
   │   ├─ shop/page.tsx         /shop              → <ShopScreen />
   │   ├─ products/[handle]/    /products/:handle  → <ProductDetailScreen />
   │   ├─ login/page.tsx        /login             → <LoginScreen />
   │   └─ register/page.tsx     /register          → <RegisterScreen />
   │
   ├─ screens/                ONE PAGE = ONE FOLDER
   │   ├─ HomeScreen/           hero, signature cakes, brand story, group order
   │   ├─ ShopScreen/           title + product grid
   │   ├─ ProductDetailScreen/
   │   │   ├─ ProductDetailScreen.tsx   (server) breadcrumb, photo, info, terms
   │   │   ├─ ProductPurchaseForm.tsx   (client) size, notes, quantity, Add to Cart
   │   │   └─ ProductDetailScreen.utils.ts
   │   ├─ LoginScreen/          LoginScreen (server) + LoginForm (client)
   │   └─ RegisterScreen/       RegisterScreen (server) + RegisterForm (client)
   │
   ├─ components/             UI USED IN MORE THAN ONE PLACE OR SITE-WIDE
   │   ├─ ui/                   shadcn primitives (Button, Input, Sheet, ToggleGroup, ...)
   │   ├─ Navbar/               + Navbar.utils.ts (useIsScrolledPast)
   │   ├─ Footer/
   │   ├─ ProductCard/          product card (Home + Shop)
   │   ├─ QuantityStepper/      +/- buttons (Product Detail + Edit Cart)
   │   ├─ NoteField/            checkbox + textarea + counter (Product Detail + Edit Cart)
   │   ├─ TextField/            input + label + error (Login + Register)
   │   ├─ AuthCard/             white card (Login + Register)
   │   └─ CartDrawer/           cart panel
   │       ├─ CartDrawer.tsx      Sheet + picks which view to show
   │       └─ components/         CartView, CartItem, EditLineView, DeliveryView
   │
   ├─ providers/              SHARED STATE (React Context + hook)
   │   ├─ CartProvider/         cart lines, drawer open/closed → useCart()
   │   └─ DeliveryProvider/     delivery date, time slot, phone → useDelivery()
   │
   ├─ lib/                    NON-UI LOGIC AND DATA
   │   ├─ product/types.ts      Product, ProductVariant, ProductImage
   │   ├─ cart/                 types.ts (CartLine), notes.utils.ts (note limits, getNoteStatus, toSavedNote)
   │   ├─ delivery/             types.ts (DeliveryTimeSlot), delivery.utils.ts (dates, phone check)
   │   ├─ auth/validation.utils.ts   email and password rules
   │   ├─ price.ts              formatPrice(1100) → "1.100"
   │   ├─ mock/                 dummy data (products, cart, delivery time slots), replaced by the API
   │   ├─ api/                  (empty) API client, filled in the API phase
   │   └─ utils/                cn() to merge classes, defineStyles()
   │
   └─ config/site.ts          navbar links, footer columns, copyright
```

Every component or screen folder follows the same pattern:
`Name.tsx` (markup), `Name.styles.ts` (Tailwind classes), `Name.utils.ts` (helpers, only if needed).
Sub-components used by only one component live in `<Name>/components/<SubName>/`.

## 2. Dependency direction

```
app  →  screens  →  components  →  components/ui
              ↘          ↘
          providers · lib · config   (usable from anywhere)
```

Lower layers never import from higher ones. For example, `components/` never imports from
`screens/`, and `lib/` never imports React components.

## 3. Server and client components

- By default every component is a **server component**: it runs on the server and sends ready
  HTML to the browser. Fast, and good for SEO.
- A file starts with `"use client"` only when it needs interaction: `useState`, event handlers,
  browser APIs, or a Context hook like `useCart()`.
- Keep client parts small. Example: `ProductDetailScreen` is a server component;
  only `ProductPurchaseForm` is a client component.
- Providers are client components that take `children`, so `layout.tsx` stays a server component.

## 4. How a page is rendered

Example: `/products/red-velvet-cake`.

1. Next.js matches the URL to `app/products/[handle]/page.tsx` with `handle = "red-velvet-cake"`.
2. `layout.tsx` renders the frame: `CartProvider` → `DeliveryProvider` → `Navbar`, `<main>`,
   `Footer`, `CartDrawer`.
3. Inside `<main>`, `page.tsx` renders `<ProductDetailScreen />`.
4. `ProductDetailScreen` (server) gets its data (now from `lib/mock`, later from `lib/api`) and
   renders the breadcrumb, photo and info, with `<ProductPurchaseForm />` (client) inside.
5. The browser receives finished HTML. Only the client parts are then hydrated to become interactive.

Note: with `cacheComponents` on, a page you leave is hidden, not removed, so its state is kept
when you come back. Login and Register reset their forms on purpose when the page is hidden.

## 5. Data flows

**Add to Cart**
`ProductPurchaseForm` → `useCart().addItem(line)` → `CartProvider.utils` merges identical lines
→ `openCart()` → `CartDrawer` reads `useCart()` → `CartView` lists the lines.

**Edit a cart line**
`CartItem` EDIT → `EditLineView` (quantity, cake wording, greeting card) → `updateLine()` in the
provider (merges with an identical line if needed).

**Toward checkout**
`CartView` CHOOSE DELIVERY TIME → `DeliveryView` → `useDelivery()` stores date, time slot and phone
→ PROCEED TO CHECKOUT → `/login`. Time slots come from `lib/mock/delivery.ts`; the date and
phone rules live in `lib/delivery/delivery.utils.ts`.

**Note limits**
Cake wording (50) and greeting card (100) limits and the over-limit check live in
`lib/cart/notes.utils.ts`. `NoteField` only shows a note; it gets its `maxLength` from the
screen or view that uses it.

**Prices**
Stored as numbers everywhere (`1100`). Formatted only when shown, with `formatPrice` from `lib/price.ts`.

## 6. Next steps

- `lib/api/`: a small fetch client (base URL from env, retry on 429) and functions such as
  `getProducts()`, `getProduct(handle)`, `login()`, `register()`, and the cart calls.
- Screens swap `lib/mock` for `lib/api` calls in server components. API data is mapped once to the
  domain types in `lib/<domain>/types.ts`.
- Store the login token, and make ACCOUNT reflect the logged-in state.
