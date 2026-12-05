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
   │   ├─ products/[handle]/    /products/:handle  → <ProductDetailScreen params />; not-found.tsx → <ProductNotFoundScreen />
   │   ├─ login/page.tsx        /login             → <LoginScreen />
   │   └─ register/page.tsx     /register          → <RegisterScreen />
   │
   ├─ screens/                ONE PAGE = ONE FOLDER
   │   ├─ HomeScreen/           hero, signature cakes, brand story, group order
   │   ├─ ShopScreen/           title + product grid (products from the API)
   │   ├─ ProductDetailScreen/
   │   │   ├─ ProductDetailScreen.tsx   (server) getProduct + skeleton + error popup; breadcrumb, photo, info, terms
   │   │   ├─ ProductPurchaseForm.tsx   (client) size, notes, quantity, Add to Cart / Out of Stock
   │   │   └─ ProductDetailScreen.utils.ts   splitSizeLabel, hasSizeChoice
   │   ├─ ProductNotFoundScreen/  "Product not found" + BACK TO SHOP
   │   ├─ LoginScreen/          LoginScreen (server) + LoginForm (client, calls useAuth().login)
   │   └─ RegisterScreen/       RegisterScreen (server) + RegisterForm (client, calls useAuth().register)
   │
   ├─ components/             UI USED IN MORE THAN ONE PLACE OR SITE-WIDE
   │   ├─ ui/                   shadcn primitives (Button, Input, Sheet, ToggleGroup, AlertDialog, ...)
   │   ├─ Navbar/               + Navbar.utils.ts (useIsScrolledPast)
   │   ├─ Footer/
   │   ├─ ProductCard/          product card (Home + Shop), takes a ProductSummary
   │   ├─ ApiErrorDialog/       popup when an API request fails (CLOSE, + TRY AGAIN on page sections)
   │   ├─ QuantityStepper/      +/- buttons (Product Detail + Edit Cart)
   │   ├─ NoteField/            checkbox + textarea + counter (Product Detail + Edit Cart)
   │   ├─ TextField/            input + label + error (Login + Register)
   │   ├─ AuthCard/             white card (Login + Register)
   │   ├─ AuthSwitchLink/       Login ↔ Register link that keeps ?redirect=
   │   └─ CartDrawer/           cart panel
   │       ├─ CartDrawer.tsx      Sheet + picks which view to show + the cart error popup
   │       └─ components/         CartView, CartItem, EditLineView, DeliveryView
   │
   ├─ providers/              SHARED STATE (React Context + hook)
   │   ├─ CartProvider/         cart from the API (lines, subtotal, busy, error), cartId in localStorage, drawer open/closed → useCart()
   │   ├─ DeliveryProvider/     delivery date, time slot, phone → useDelivery()
   │   ├─ AuthProvider/         who is logged in (token cookie, customer) → useAuth(), useLeaveWhenLoggedIn()
   │   └─ CheckoutProvider/     placeOrder flow, checkout busy/errors, "checkout pending" note in sessionStorage → useCheckout()
   │
   ├─ lib/                    NON-UI LOGIC AND DATA
   │   ├─ api/                  THE ONLY PLACE THAT CALLS THE API
   │   │   ├─ client.ts           apiFetch(path, { method, body, accessToken }): base URL, JSON, Authorization when given, throws ApiError(status, message, code, fieldErrors). Shared
   │   │   ├─ errors.ts           getApiErrorDetails(error) → { message, fieldErrors } (Login, Register, checkout for now)
   │   │   ├─ mappers.ts          shared helpers: toThousands, toSizeTitle, NO_SIZE_TITLE, FALLBACK_IMAGE_URL
   │   │   ├─ debug.ts            TEMP (testing only): DEBUG_API switch, fakes slow / 429 / 500. Remove before commit
   │   │   ├─ products/           one folder per domain
   │   │   │   ├─ products.ts           getProducts() + getProduct(handle) (cached) + mappers → ProductSummary / Product
   │   │   │   └─ products.response.ts  raw API response shapes (used only inside lib/api)
   │   │   ├─ auth/
   │   │   │   ├─ auth.ts               login, register, getCustomer (no cache)
   │   │   │   └─ auth.response.ts      raw auth response shapes
   │   │   └─ cart/
   │   │       ├─ cart.ts               createCart, addCartLine, getCart, updateCartLine, removeCartLine, updateCartBuyerIdentity (no cache) + mapper → Cart
   │   │   │   └─ cart.response.ts      raw cart response shapes
   │   │   └─ checkout/
   │   │       ├─ checkout.ts           checkout(request, accessToken) → { message } (POST /checkout)
   │   │       └─ checkout.response.ts  raw checkout response shape
   │   ├─ product/              product.types.ts (ProductSummary, Product, ProductVariant, ProductImage)
   │   ├─ cart/                 cart.types.ts (Cart, CartLine, NewCartLine, CartLineChanges), notes.utils.ts (note limits, getNoteStatus, toSavedNote)
   │   ├─ delivery/             delivery.types.ts (DeliveryTimeSlot), delivery.utils.ts (dates, phone check, API date/time texts)
   │   ├─ auth/                 auth.types.ts (AuthSession, Customer, NewCustomer), validation.utils.ts (form rules, toFormFieldErrors)
   │   ├─ price.ts              formatPrice(1100) → "1.100"
   │   ├─ mock/                 dummy data not yet from the API (delivery slots) + demo-labels.ts (demo badges/notes per handle)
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
3. Inside `<main>`, `page.tsx` renders `<ProductDetailScreen params={params} />`. `params` is a
   Promise in Next 16; the screen awaits it inside `<Suspense>` (awaiting it outside would block
   the whole page and fails `next build`).
4. `ProductDetailScreen` (server) gets the product from the API (see "Product detail" in 5) and
   renders the breadcrumb, photo and info, with `<ProductPurchaseForm />` (client) inside.
5. The browser receives finished HTML. Only the client parts are then hydrated to become interactive.

Note: with `cacheComponents` on, a page you leave is hidden, not removed, so its state is kept
when you come back. Login and Register reset their forms on purpose when the page is hidden.

## 5. Data flows

**Home "Our Signature Cakes" (API → server → screen)**

1. `HomeScreen` renders the hero, brand story and group order straight away. The cakes section is
   inside `<Suspense>`; until it is ready the user sees `SignatureCakesSkeleton` (title + three
   grey cards).
2. `SignatureCakesSection` (async server component) calls `getProducts()`.
3. `getProducts()` (`lib/api/products/products.ts`, `"use cache"` + `cacheLife("hours")`) returns the
   stored copy if there is one. If not, it calls `apiFetch("/all-products")`.
4. `apiFetch` (`lib/api/client.ts`) sends the request. A 4xx/5xx answer or `success: false`
   becomes an `ApiError` with the HTTP status. No automatic retry.
5. Back in `getProducts()`, every API item goes through the mapper (`toProductSummary`): title →
   name, "850000.0" → 850, bestseller/seasonal → badge, first photo (or the placeholder) →
   image. The mapped list is what gets cached.
6. `SignatureCakesSection` takes the first three and renders `ProductCard`s.
7. If step 3–5 threw, the `try/catch` in `SignatureCakesSection` catches it (outside the cached
   function, so errors are never stored). It waits for a real visitor (`connection()`, so a
   failure during `next build` is not baked into the static page) and renders `ApiErrorDialog`
   (client). TRY AGAIN → `router.refresh()` → the server renders the section again → back to
   step 2. CLOSE → the popup closes and the section stays empty.

**Shop product grid (same API flow as Home)**

1. `ShopScreen` renders the title and the prices note straight away. The grid is inside
   `<Suspense>`; until it is ready the user sees `ProductGridSkeleton` (8 grey cards in the same
   grid, via the shared `ProductGridFrame`).
2. `ProductGridSection` (async server component) calls the same `getProducts()`, so Home and Shop
   share one cached copy of the list (steps 3–5 above).
3. It adds the "*Only available in Surabaya" note to the first 2 products and the demo badges
   (`withDemoBadges`, fixed positions 1, 3, 4, 6, 8, 9), then renders all products as
   `ProductCard`s.
4. On error: same `try/catch` + `connection()` + `ApiErrorDialog` as Home. The popup is portaled
   on top of the page, so after CLOSE the title stays and nothing is left where the grid was.

**Product detail (`/products/:handle`)**

1. `page.tsx` passes `params` (a Promise) to `ProductDetailScreen`. Its `generateMetadata` calls `getProduct(handle)` for the tab title "<Name> | Union Bakery"
   ("Product not found | ..." when missing, a general title if the API fails). Identical `fetch`
   calls in one render are shared, so this is one API request, not two.
2. `ProductDetailScreen` puts `ProductDetailSection` in `<Suspense>`; the section awaits
   `params` to get the handle. Until it is ready the user
   sees `ProductDetailSkeleton`: the real breadcrumb links with a grey line for the name, a grey
   square photo, and grey shapes for each part of the info column.
3. `ProductDetailSection` calls `getProduct(handle)` (`"use cache"`, one copy per handle) →
   `apiFetch("/product/<handle>")`. The mapper (`toProduct`) adds the handle from the URL (the
   response has none), turns "850000.0" into 850 and "24" into "24 cm", sets `price` to the
   lowest size price, and falls back to the placeholder photo and the product name as alt text.
4. `data: null` → `getProduct` returns null → `notFound()` → `app/products/[handle]/not-found.tsx`
   shows `ProductNotFoundScreen`. Because the page has already started streaming (the skeleton),
   Next answers 200 with `<meta name="robots" content="noindex">` instead of a 404 status (Next
   docs: with Cache Components a request-time 404 needs Proxy).
5. API error → same `try/catch` + `connection()` + `ApiErrorDialog`; behind the popup only the
   breadcrumb (HOME • SHOP) is shown.
6. Otherwise the demo labels are added and `ProductPurchaseForm` renders. One "Default Title"
   variant → no Cake Size block (`hasSizeChoice`), Add to Cart uses that variant. Every variant
   sold out → the button reads OUT OF STOCK and is disabled.

**Demo badges and notes (temporary data, not from the API)**
The API sends no bestseller/seasonal and no "only in Surabaya" field yet. `lib/mock/demo-labels.ts`
lists them per product handle, and `withDemoBadge` / `withDemoNote` add them after the API data
arrives: Home adds badges only, Shop and Product detail add badges and notes. A label from the
API always wins; a handle that is not listed is left as it is. Remove the file once the API has
the fields.

Because the result is cached, Home is built ahead of time (static) and refreshed at most once an
hour; most visitors never trigger an API call.

**Cart (browser → Natron cart API)**
The cart lives in the API. `CartProvider` (client) calls `lib/api/cart/cart.ts` from the browser
(the API allows it, so the rate limit counts per visitor). Nothing is cached. Every call returns
the whole cart; the mapper (`toCart`) turns it into `Cart { id, lines, subtotal }`: prices
"850000.0" → 850, size "24" → "24 cm" ("Default Title" → no size), attributes "Cake Wording" /
"Greetings" → `cakeWording` / `greetingCard`, subtotal from `cost.subtotalAmount`. The provider
then replaces its cart with it (no guessing ahead of the API).

1. Page load: `CartProvider` reads `cartId` from localStorage (the whole id, with `?key=...`).
   If there is one: `getCart(cartId)` (POST /get-cart). The API has no such cart (`cart: null`, or
   a 400) → the id is removed and the cart starts empty. Other errors → error popup.
2. Add to Cart: `ProductPurchaseForm` → `useCart().addItem({ variantId, quantity, notes })`. No
   cart yet → `createCart` (POST /createCart, creates the cart with this first line) and the new
   id is saved; otherwise `addCartLine` (POST /cart-line-add). If the saved cart has expired
   meanwhile, /cart-line-add does not fail: the API makes a new cart with just this line and
   returns its new id, which is saved like any other response (no popup, no reload). The button
   reads ADDING... while it runs. Success → toast "Item added to cart" with VIEW CART (`openCart()`); the panel does not
   open by itself.
3. Edit: `CartItem` EDIT → `EditLineView` → UPDATE → `updateLine()` → `updateCartLine` (POST
   /update-cart-line; an empty note is sent as "" so the API removes it). Back to the cart list
   only after it worked. UPDATE reads SAVING... and is disabled while it runs.
4. Remove: `CartItem` REMOVE → `removeItem()` → `removeCartLine` (POST /remove-cart-item,
   `lineIds`). REMOVE is disabled while any cart request runs.
5. Any failed call: the cart stays as it was, the provider keeps the `error`, and `CartDrawer`
   shows `ApiErrorDialog` with CLOSE only (no TRY AGAIN: repeating an Add to Cart could add it
   twice). CLOSE → `dismissError()`.
6. Empty cart: `CartView` shows "Your cart is empty" with no subtotal bar. While the saved cart is
   still loading, the panel body stays blank instead.
7. `updateCartBuyerIdentity(cartId, accessToken)` (POST /update-cart-buyer-identity, raw token
   in `Authorization`) links the cart to the logged-in customer. Called by checkout only (below).

**Login, register and who is logged in (browser → Natron auth API)**
`AuthProvider` (client, root layout, around the cart) calls `lib/api/auth/auth.ts` from the
browser. The token is kept in a cookie `accessToken`, written by the browser
(`AuthProvider.utils.ts`): expires at the API's `expiresAt`, `path=/`, `SameSite=Lax`, `Secure`
on https. No library.

1. Page load: a saved cookie → `getCustomer(token)` (GET /customer, `Authorization: <token>`).
   Customer back → logged in. `data: null` (unknown or expired token) or 401 → cookie removed,
   logged out. Other errors (no network, 429) → logged out for now, cookie kept for next time.
   `isLoading` is true until this is done; the navbar keeps ACCOUNT hidden (space kept) meanwhile.
2. Login: `LoginForm` → `useAuth().login(email, password)` → POST /login → `{ accessToken,
expiresAt }` → cookie written → `getCustomer` → customer stored. Register: `RegisterForm` →
   `useAuth().register(...)` → POST /register (`first_name`, `last_name`; promotions not sent)
   → same token, so the new customer is logged in straight away.
   If `getCustomer` fails right after (429, 500, no network, or `data: null`), the cookie is
   removed again and the error goes to the form: not logged in, also not after a reload.
3. `useLeaveWhenLoggedIn()` on Login and Register: once `isLoggedIn` is true (just logged in, or
   already logged in when the page opened) it goes to `?redirect=` (a path on this site only) or
   Home. One rule for both cases. `AuthSwitchLink` keeps `?redirect=` between Login and Register.
4. Errors: `apiFetch` throws `ApiError` with `status`, `code` and `fieldErrors` (API `errors[]`
   items that name a field; others are skipped). The forms call `getApiErrorDetails` and show
   field messages under the matching fields (code 3; code 4 "E-mail already taken" under Email;
   `first_name` → First Name) or one message under the password on Login / above REGISTER on
   Register (code 5 "Invalid E-mail or
   Password"; 429, 500 and no network all show "Something went wrong. Please try again.", on
   purpose no rate-limit text). Editing a field hides them. The popups from Phase 2/3 keep
   `getApiErrorMessage(status)` for now (to be merged in the refactor branch).
5. Logout (navbar menu, `useLogOutWithMessage` in Navbar): cookie removed, customer cleared,
   toast "You have been logged out."; same page, no redirect. The cart (`cartId`) is kept.
6. Checkout after login: see "Checkout" below.

**Checkout (browser → Natron cart + checkout API)**
`CartView` CHOOSE DELIVERY TIME → `DeliveryView` → `useDelivery()` stores date, time slot and phone
(digits only, `toPhoneDigits`; the field shows it with dashes, `formatPhone`)
(slots from `lib/mock/delivery.ts`, rules in `lib/delivery/delivery.utils.ts`) → PROCEED TO
CHECKOUT → `useCheckout().proceedToCheckout()`. `CheckoutProvider` (client, root layout, inside
Auth, Cart and Delivery because it needs all three) holds the flow:

1. Logged in → `placeOrder(details)`:
   1. `updateCartBuyerIdentity(cartId, token)` links the cart to the customer.
   2. `checkout({ cartId, phone, deliveryDate, deliveryTime }, token)` → POST /checkout.
      `deliveryDate` is "YYYY-MM-DD" from the local date (`toApiDeliveryDate`, date-fns `format`,
      not `toISOString`, which would move a late-night day back in UTC); `deliveryTime` is the
      date plus slot label, "8 Dec 2026, 11AM - 2PM" (`toApiDeliveryTime`); phone is sent as
      digits only (the service drops the dashes and anything else).
   3. Success → toast with the API message (fallback "Checkout has successfully!"), panel closed,
      `clearCart()` (cartId removed from localStorage, empty cart), `useDelivery().reset()`.
   4. Failure → 401 or code 6: toast "Please log in again.", `logout()` (cookie removed), then the same as logged out (step 2),
      so it carries on after the new login. Code 3 naming phone / deliveryDate / deliveryTime:
      the message shows under that field (editing the field hides it). Anything else (429, 500,
      no network, code 3 about the cart id): "Something went wrong. Please try again." above the
      button. Field messages come from `getApiErrorDetails`.
2. Logged out → the details go to sessionStorage key `pendingCheckout` (`{ deliveryDate:
"YYYY-MM-DD", timeSlotId, phone (digits) }`; the key being there is the "checkout pending" flag), the
   panel closes, `router.push("/login?redirect=<current path>")`. `AuthSwitchLink` keeps
   `?redirect=` on Register, so both work.
3. After login / register: once `isLoggedIn`, the login check is done and the saved cart has
   loaded, an effect in `CheckoutProvider` takes the note (read and deleted in one step, so it
   runs once, also under Strict Mode), puts the details back into `useDelivery()`, opens the
   panel and calls `placeOrder` without a click. The panel switches to Delivery when checkout
   starts. If the details no longer work (the day has passed) or there is no cart, the panel just
   opens and the visitor carries on by hand. It may start while Login is still on screen: Login
   then sends the visitor back, and the panel (root layout) stays open. `usePathname()` is not
   used to wait for that, because in the root layout it stops the product pages from being
   prebuilt.
4. While it runs (`isCheckingOut`): PROCEED reads "Processing order..."; BACK, the date, time and
   phone fields, the close X, EDIT and REMOVE are disabled; `CartDrawer` ignores close requests
   and blocks Esc and clicks outside. A ref also stops a fast double click from ordering twice.

**Note limits**
Cake wording (50) and greeting card (100) limits and the over-limit check live in
`lib/cart/notes.utils.ts`. `NoteField` only shows a note; it gets its `maxLength` from the
screen or view that uses it.

**Prices**
Stored as numbers everywhere (`1100`). Formatted only when shown, with `formatPrice` from `lib/price.ts`.

## 6. Next steps

- Refactor branch: one error message function for every API error (`getApiErrorDetails`).
