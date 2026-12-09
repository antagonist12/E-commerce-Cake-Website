# Architecture

How the project is organized, how a page is rendered, and how data moves through the app.
For code style rules see [CONVENTIONS.md](CONVENTIONS.md). For design values see [DESIGN.md](DESIGN.md).

## 1. Folder map

```
antikode-cake-shop/
├─ docs/                      project documents
│   ├─ CONVENTIONS.md           how to write code here
│   ├─ DESIGN.md                values from Figma + decisions outside Figma
│   └─ ARCHITECTURE.md          this file
├─ public/images/             static images, served at "/images/..."
│
└─ src/
   ├─ app/                    ROUTING: folder = URL
   │   ├─ layout.tsx            frame for every page: fonts, providers, "Skip to content", Navbar, <main id="main-content">, Footer, CartDrawer
   │   ├─ not-found.tsx         404 for any unknown URL → <NotFoundScreen /> (title "Page not found | Union Bakery")
   │   ├─ icon.svg              tab icon: white "U" on army green (replaces the default Next favicon)
   │   ├─ globals.css           design tokens (colors, fonts) + Tailwind
   │   ├─ page.tsx              /                  → <HomeScreen />
   │   ├─ shop/page.tsx         /shop              → <ShopScreen />
   │   ├─ products/[handle]/    /products/:handle  → <ProductDetailScreen params />; not-found.tsx → <NotFoundScreen /> ("Product not found")
   │   ├─ group-order/ faq/ forgot-password/ profile/ terms/ privacy/   each a page.tsx → <ComingSoonScreen /> (not built yet)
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
   │   ├─ NotFoundScreen/       title + message + one button; used by the global 404 and "Product not found"
   │   ├─ ComingSoonScreen/     "Coming soon" page (NotFoundScreen with fixed text); Group Order, FAQ, Forgot Password, Terms, Privacy
   │   ├─ LoginScreen/          LoginScreen (server) + LoginForm (client, calls useAuth().login)
   │   └─ RegisterScreen/       RegisterScreen (server) + RegisterForm (client, calls useAuth().register)
   │
   ├─ components/             UI USED IN MORE THAN ONE PLACE OR SITE-WIDE
   │   ├─ ui/                   shadcn primitives (Button, Input, Sheet, ToggleGroup, AlertDialog, ...)
   │   ├─ Navbar/               + Navbar.utils.ts (useIsScrolledPast)
   │   ├─ Footer/
   │   ├─ ProductCard/          product card (Home + Shop), takes a ProductSummary
   │   ├─ ApiErrorDialog/       popup when an API request fails: shows the message it is given (CLOSE, + TRY AGAIN on page sections)
   │   ├─ ThemeToggle/          light/dark switch in the navbar (sun / moon)
   │   ├─ QuantityStepper/      +/- buttons and a typeable number, 1 or more (max 9 digits); value number | null, isValidQuantity (Product Detail + Edit Cart)
   │   ├─ NoteField/            checkbox + textarea + counter (Product Detail + Edit Cart)
   │   ├─ TextField/            input + label + error (Login + Register)
   │   ├─ AuthCard/             white card (Login + Register)
   │   ├─ AuthSwitchLink/       Login ↔ Register link that keeps ?redirect=
   │   ├─ SplashScreen/         opening black screen with the logo filling in white (client), used by HomeScreen, once per session (and again when leaving Login/Register without logging in, `splashReplay.ts`)
   │   ├─ BackToTop/            floating "back to top" button (client), rendered in the root layout
   │   ├─ LastPageTracker/      remembers the last non-Coming-soon page (sessionStorage) for the Coming soon BACK button; rendered in the root layout
   │   ├─ ArrowSlide/           the arrow on SHOP NOW buttons (slides on hover)
   │   └─ CartDrawer/           cart panel
   │       ├─ CartDrawer.tsx      Sheet + picks which view to show + the cart error popup
   │       └─ components/         CartView (+ EmptyCartSuggestions, a server component given by the layout), CartItem, EditLineView, DeliveryView
   │
   ├─ providers/              SHARED STATE (React Context + hook)
   │   ├─ CartProvider/         cart from the API (lines, subtotal, busy, error), cartId in localStorage, drawer open/closed → useCart()
   │   ├─ DeliveryProvider/     delivery date, time slot, phone, address → useDelivery()
   │   ├─ AuthProvider/         who is logged in (token cookie, customer) → useAuth(), useLeaveWhenLoggedIn()
   │   ├─ CheckoutProvider/     placeOrder flow, checkout busy/errors, "checkout pending" note in sessionStorage → useCheckout()
   │   └─ ThemeProvider/        next-themes: "dark" class on <html>, light by default, saved choice → useTheme()
   │
   ├─ lib/                    NON-UI LOGIC AND DATA
   │   ├─ api/                  THE ONLY PLACE THAT CALLS THE API
   │   │   ├─ client.ts           apiFetch(path, { method, body, accessToken }): base URL, JSON, Authorization when given, throws ApiError(status, message, code, fieldErrors). Shared
   │   │   ├─ errors.ts           getApiErrorDetails(error) → { message, fieldErrors, display }: the one source of error texts (every popup and form)
   │   │   ├─ mappers.ts          shared helpers: toThousands, toSizeTitle, NO_SIZE_TITLE, FALLBACK_IMAGE_URL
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
   │   ├─ delivery/             delivery.types.ts (DeliveryTimeSlot), delivery.utils.ts (dates, phone and address checks, API date/time texts)
   │   ├─ auth/                 auth.types.ts (AuthSession, Customer, NewCustomer), validation.utils.ts (form rules, toFormFieldErrors)
   │   ├─ price.ts              formatPrice(1100, currencyCode) → "1.100" (other currencies get their code in front), DEFAULT_CURRENCY_CODE "IDR"
   │   ├─ mock/                 dummy data not yet from the API (delivery slots) + demo-labels.ts (demo badges/notes per handle)
   │   └─ utils/                cn() to merge classes, defineStyles(), useCountUp() (number counts to a new value), flyToCart() (Add to Cart photo flies to CART)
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
   inside `<Suspense>`; until it is ready the user sees `SignatureCakesSkeleton` (title + four
   grey cards).
2. `SignatureCakesSection` (async server component) calls `getProducts()`.
3. `getProducts()` (`lib/api/products/products.ts`, `"use cache"` +
   `cacheLife({ stale: 30, revalidate: 30, expire: 600 })`) returns the stored copy if there is
   one. Older than 30 s: the visitor still gets it and Next refreshes it in the background. Not
   asked for in 10 minutes: thrown away, the next visitor waits for `apiFetch("/all-products")`.
   Errors are never stored. Home and Shop are prebuilt with the products in the page (build
   output: `○ / 30s 10m`), and rebuilt in the background at most every 30 s. Because `stale` is
   under 5 minutes, Next keeps the product data out of the route's App Shell (the part reused
   for instant client navigation), so that shell shows the skeleton and the cards stream in.
4. `apiFetch` (`lib/api/client.ts`) sends the request. A 4xx/5xx answer or `success: false`
   becomes an `ApiError` with the HTTP status. No automatic retry.
5. Back in `getProducts()`, every API item goes through the mapper (`toProductSummary`): title →
   name, "850000.0" → 850, `currencyCode` (fallback "IDR"), isPO/bestseller/seasonal → badge
   ("Pre-Order" first), isPackaging, first
   photo (or the placeholder) → image. The mapped list is what gets cached.
6. `SignatureCakesSection` leaves out packaging items (`isPackaging`), takes the first four
   (`SIGNATURE_PRODUCT_COUNT`) and renders
   `ProductCard`s: 4 columns on desktop, a sideways list on mobile.
7. If step 3–5 threw, the `try/catch` in `SignatureCakesSection` catches it (outside the cached
   function, so errors are never stored). It waits for a real visitor (`connection()`, so a
   failure during `next build` is not baked into the static page) and renders `ApiErrorDialog`
   (client) with `getApiErrorDetails(error).message`. TRY AGAIN → `router.refresh()` → the server renders the section again → back to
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
   shows `NotFoundScreen` ("Product not found", BACK TO SHOP). Because the page has already started streaming (the skeleton),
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
the whole cart; the mapper (`toCart`) turns it into `Cart { id, lines, subtotal, currencyCode,
buyer }`: prices "850000.0" → 850, size "24" → "24 cm" ("Default Title" → no size), attributes
"Cake Wording" / "Greetings" → `cakeWording` / `greetingCard`, `availableForSale` and the photo's
id/size per line, subtotal from `cost.subtotalAmount`, `buyerIdentity.customer` (e-mail, names)
→ `buyer` (null for a guest cart). The provider
then replaces its cart with it (no guessing ahead of the API).

1. Cart per customer (this browser only: the API has no "get the cart of a customer"). Once the
   saved login has been checked, and after every login, register or logout, `CartProvider` runs
   `syncCartWithCustomer` (`CartProvider.account.ts`). localStorage: `cartId` = the active cart
   (whole id, with `?key=...`), `cartOwner` = the customer id it belongs to (missing = guest),
   `cartId:<customerId>` = a customer's cart put aside while they are logged out.
   - The active cart belongs to someone no longer logged in (logout, expired login, another
     account) → put aside under their id, the cart starts empty.
   - Guest, or the same customer (page reload) → `getCart(cartId)`; `cart: null` or 400 → the id
     is removed and the cart starts empty. Other errors → error popup.
   - Rule: the cart held at login always wins; carts are never merged (with the automatic
     checkout after login, merged old items would be ordered unseen).
   - A customer just logged in, no guest items (no guest cart, or an empty one) → their
     put-aside cart comes back (expired → forgotten, empty cart).
   - Guest items → `updateCartBuyerIdentity(guestCartId, token)` links it; the customer's
     put-aside cart (`cartId:<customerId>`) is dropped, with no API call.
     Fails (an error, or a 200 whose cart still has no buyer: what the API answers for a token
     it does not accept, checked live) → toast "We couldn't link your cart to your account. It will be linked at checkout.",
     the cart stays usable.
   - While this runs `isSyncing` (and `isPending`) is true: the panel shows "Loading your
     cart...", Add to Cart waits, and the automatic checkout after login waits too (it then
     checks out exactly the cart held at login).
2. Add to Cart: `ProductPurchaseForm` → `useCart().addItem({ variantId, quantity, notes })`. No
   cart yet → `createCart` (POST /createCart, creates the cart with this first line) and the new
   id is saved. Logged in, `createCart` sends the token (`Authorization`), so the new cart
   belongs to the customer (`buyerIdentity` set); a token the API does not accept (live: 201
   with `data: null`, or 401 / code 6) → created again once without it, so Add to Cart still
   works. /cart-line-add never sends the token (not in the API docs). With a cart:
   `addCartLine` (POST /cart-line-add). If the saved cart has expired
   meanwhile, /cart-line-add does not fail: the API makes a new cart with just this line and
   returns its new id, which is saved like any other response (no popup, no reload). The button
   reads ADDING... while it runs. Success → toast "Item added to cart" with VIEW CART (`openCart()`); the panel does not
   open by itself.
3. Edit: `CartItem` edit button → `EditLineView` → UPDATE → `updateLine()` → `updateCartLine` (POST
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
   in `Authorization`) links the cart to the logged-in customer. Called after login (step 1) and
   by checkout when the cart does not name the customer yet (below).

**Login, register and who is logged in (browser → Natron auth API)**
`AuthProvider` (client, root layout, around the cart) calls `lib/api/auth/auth.ts` from the
browser. The token is kept in a cookie `accessToken`, written by the browser
(`AuthProvider.utils.ts`): expires at the API's `expiresAt`, `path=/`, `SameSite=Lax`, `Secure`
on https. No library.

1. Page load: a saved cookie → `getCustomer(token)` (GET /customer, `Authorization: <token>`;
   mapped to `Customer { id, firstName, lastName, email, displayName }`, the id keys the
   customer's cart).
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
   Register (code 5 "Invalid E-mail or Password"). Editing a field hides them. Errors the
   visitor can't fix (`display: "popup"`: 429, 500, no network) open `ApiErrorDialog` with CLOSE
   only; the form keeps what was typed.
5. Logout (navbar menu, `useLogOutWithMessage` in Navbar): cookie removed, customer cleared,
   toast "You have been logged out."; same page, no redirect. The cart is put aside for this
   customer (see "Cart", step 1) and the panel shows an empty cart; it comes back at their next
   login in this browser.
6. Checkout after login: see "Checkout" below.

**Checkout (browser → Natron cart + checkout API)**
`CartView` CHOOSE DELIVERY TIME → `DeliveryView` → `useDelivery()` stores date, time slot, phone and address
(digits only, `toPhoneDigits`; the field shows it with dashes, `formatPhone`)
(slots from `lib/mock/delivery.ts`, rules in `lib/delivery/delivery.utils.ts`) → PROCEED TO
CHECKOUT → `useCheckout().proceedToCheckout()`. `CheckoutProvider` (client, root layout, inside
Auth, Cart and Delivery because it needs all three) holds the flow:

1. Logged in → `placeOrder(details)`:
   1. `updateCartBuyerIdentity(cartId, token)` links the cart to the customer, only when the
      cart's `buyer` is missing or has another e-mail (the cart's buyer has no customer id).
   2. `checkout({ cartId, phone, deliveryDate, deliveryTime }, token)` → POST /checkout. The
      address is not part of it: the API has no address field.
      `deliveryDate` is "YYYY-MM-DD" from the local date (`toApiDeliveryDate`, date-fns `format`,
      not `toISOString`, which would move a late-night day back in UTC); `deliveryTime` is the
      date plus slot label, "8 Dec 2026, 11AM - 2PM" (`toApiDeliveryTime`); phone is sent as
      digits only (the service drops the dashes and anything else).
   3. Success → toast with the API message (fallback "Checkout has successfully!"), panel closed,
      `clearCart()` (cartId removed from localStorage, empty cart), `useDelivery().reset()`.
   4. Failure → 401 or code 6: toast "Your session has expired. Please log in again.", `logout()` (cookie removed), then the same as logged out (step 2),
      so it carries on after the new login. Code 3 naming phone / deliveryDate / deliveryTime:
      the message shows under that field (editing the field hides it). Anything else (429, 500,
      no network, code 3 about the cart id) → `popupMessage`, which `CartDrawer` shows as
      `ApiErrorDialog` with CLOSE only, over the panel; the delivery details stay, so PROCEED can
      be pressed again. Texts come from `getApiErrorDetails` (a code 3 about no delivery field
      shows the general "Something went wrong. Please try again.").
2. Logged out → the details go to sessionStorage key `pendingCheckout` (`{ deliveryDate:
"YYYY-MM-DD", timeSlotId, phone (digits), address }`; the key being there is the "checkout pending" flag), the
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
   phone fields, the close X, the edit and remove buttons are disabled; `CartDrawer` ignores close requests
   and blocks Esc and clicks outside. A ref also stops a fast double click from ordering twice.

**Note limits**
Cake wording (50) and greeting card (100) limits and the over-limit check live in
`lib/cart/notes.utils.ts`. `NoteField` only shows a note; it gets its `maxLength` from the
screen or view that uses it.

**Prices**
Stored as numbers everywhere (`1100`). Formatted only when shown, with `formatPrice` from
`lib/price.ts`. Each price carries the API's `currencyCode` (`ProductSummary`, `Product`,
`CartLine`, `Cart`; mapped with `toCurrencyCode` in `lib/api/mappers.ts`, fallback "IDR").
Rupiah is shown as the design wants (no currency, "in thousands of rupiah" note); another
currency would get its code in front ("USD 85"). The fixed delivery texts on Product detail
("IDR 350,000" etc.) are plain text and stay as they are.

**API errors (one source)**
`apiFetch` throws `ApiError(status, message, code, fieldErrors)`. `getApiErrorDetails(error)` in
`lib/api/errors.ts` is the only place that turns it into text, and says how to show it (the texts are in `lib/messages.ts`, with the other shared messages):

| Code / status         | Text                                                            | `display` |
| --------------------- | --------------------------------------------------------------- | --------- |
| 0 / 500               | "Something went wrong. Please try again."                       | popup     |
| 2 / 429               | "Too many requests. Please try again in a moment."              | popup     |
| 3 / 400               | the API's message + per-field messages                          | inline    |
| 4                     | "E-mail already taken" (also on the Email field)                | inline    |
| 5                     | "Invalid E-mail or Password"                                    | inline    |
| 6 / 401               | "Your session has expired. Please log in again." (`LOGGED_OUT`) | popup     |
| no network / anything | "Something went wrong. Please try again."                       | popup     |

- Page sections (Home, Shop, Product detail) and the cart always use a popup (`ApiErrorDialog`
  gets the text as a `message` string, so server components can pass it).
- Login, Register and checkout: "inline" → red text in the form / under the delivery field;
  "popup" → `ApiErrorDialog` with CLOSE only.
- Checkout handles 401 / code 6 itself: toast `LOGGED_OUT`, log out, Login (see "Checkout").

**Light / dark mode**
`ThemeProvider` (`next-themes`, root layout, around everything) sets the class `dark` on `<html>`
(`attribute="class"`, `defaultTheme="light"`, `enableSystem={false}`). Its script runs before
the page is drawn, so a saved dark choice shows no white flash; `<html suppressHydrationWarning>`
because that class is added before React starts. `ThemeToggle` in the navbar (after ACCOUNT on
desktop, before the menu button on mobile) shows a sun in light mode and a moon in dark mode and
calls `setTheme`; until the page runs in the browser it renders an empty button of the same
size (`useSyncExternalStore`), so the icon never mismatches the server HTML. Colors change only
through the `.dark` token block in `app/globals.css`; the sonner toast follows `resolvedTheme`.

**Accessibility (Phase 7)**

- "Skip to content" is the first link on every page (hidden until focused) and jumps to
  `<main id="main-content">`.
- Focus ring: a 2px `--ring` outline on anything focused by keyboard (`:focus-visible` in
  `globals.css`); shadcn parts keep their own ring. Navbar, mobile menu and footer set `--ring`
  to white so the ring shows on the green / dark bars.
- The cart panel is opened without a Radix trigger, so `CartDrawer` remembers the focused
  element when it opens and gives it the focus back when it closes.
- One h1 per page: Login and Register have a screen-reader-only h1 ("Login" / "Register"); the
  boxes are h2. Shop has a screen-reader-only h2 ("All cakes") above the cards (h3).
- Every icon-only button has an `aria-label` (cart close, menu, theme, − / +, password eye).

## 6. Next steps

- Fine-tune the `.dark` tokens if the dark mode look needs it.

## Debug period (local only)

`src/lib/api/debug.ts` exports `debugApi()`, called in HomeScreen, ShopScreen and
ProductDetailScreen right before `getProducts()` / `getProduct()` (outside the cached
functions, so it runs on every request). It reads `DEBUG_API` from `.env.local`:

- `slow`: waits 3 seconds (after `connection()`, so the skeleton streams first);
- `429`: throws `ApiError(429)` → popup "Too many requests. Please try again in a moment.";
- `500`: throws `ApiError(500)` → popup "Something went wrong. Please try again.";
- empty or not set: does nothing.

It only works in `npm run dev` (`NODE_ENV === "development"`); in a production build it returns
straight away, so it is off in production. `.env.example` lists `DEBUG_API=` (empty).
