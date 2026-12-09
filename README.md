# Union Bakery

A cake shop storefront for Union Bakery

- **Live demo:** https://union-bakery-cake.vercel.app

## Features

### Test requirements

- [x] Product list from the API (Home and Shop)
- [x] Home "Our Signature Cakes" shows 4 products
- [x] Product detail with cake sizes and optional notes (cake wording, greeting card)
- [x] Add to Cart disabled when the product is out of stock
- [x] Cart: add, remove, update quantity and notes
- [x] Delivery date, time slot, phone number and address
- [x] Login required before checkout; after logging in, checkout continues by itself
- [x] Checkout success shown as a toast (no separate checkout page)

### Extras

- Accessibility: skip link, visible keyboard focus, focus returns after closing the cart, labelled controls, one h1 per page, AA text contrast
- Responsive from small phones (375px) to wide desktop
- Light / dark mode
- Motion beyond Figma, all off with reduced motion: opening screen, scroll reveal and slow photo zoom on Home, a product that flies into the cart, shimmering skeletons, an image lightbox that grows out of the thumbnail
- Shop: search, price range (min and max) and sort (price, name)
- Navbar: cart count bubble, account menu (initials, Edit profile, Logout), mobile menu; back-to-top button
- Error handling: validation errors inline, server / rate-limit / network errors as a popup
- Cart per customer: put aside on logout, brought back on login; the cart you hold when you log in always wins
- Products cache to stay under the API rate limit
- Typeable quantity (digits only, minimum 1)

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components)
- React 19, TypeScript
- Tailwind CSS 4, [shadcn/ui](https://ui.shadcn.com) (Radix)
- [sonner](https://sonner.emilkowal.ski) (toasts), [next-themes](https://github.com/pacocoursey/next-themes), [date-fns](https://date-fns.org)

## Getting started

Requires Node.js 20.9 or newer (developed on Node 20.19).

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

| Command                                   | What it does                      |
| ----------------------------------------- | --------------------------------- |
| `npm run dev`                             | Development server                |
| `npm run build` then `npm start`          | Production build and server       |
| `npm run lint`                            | ESLint                            |
| `npm run format` / `npm run format:check` | Format with Prettier / check only |

## Environment variables

| Name                       | Required | Description                                                                                                   |
| -------------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Yes      | API base URL: `https://api-natron.antikode.dev/api` (in `.env.example`)                                       |
| `DEBUG_API`                | No       | `npm run dev` only: `slow`, `429` or `500` fakes a slow or failing products API to check skeletons and popups |

## Project structure

```
src/
├─ app/         routes, layout, global styles and tokens
├─ screens/     one folder per page (Home, Shop, Product detail, Login, Register, Not found, Coming soon)
├─ components/  shared UI (Navbar, Footer, CartDrawer, ProductCard, ...) and shadcn/ui in ui/
├─ providers/   site-wide state: auth, cart, delivery, checkout, theme
├─ lib/         API client and services, types, utils, mock data
└─ config/      site links
```

More detail:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): folder map, rendering, data flows
- [docs/DESIGN.md](docs/DESIGN.md): Figma reference and design decisions
- [docs/CONVENTIONS.md](docs/CONVENTIONS.md): code conventions

## Decisions and assumptions

- **Prices** are shown in thousands of rupiah, as in Figma (`850` = IDR 850,000). The Shop price range uses the same unit: type `640` to mean IDR 640,000.
- **Products cache:** fresh for 30 s, then refreshed in the background; kept up to 10 minutes. Errors are never cached, so TRY AGAIN always asks the API again.
- **No checkout page:** a successful order shows a toast, closes the cart and clears it.
- **Login token** is kept in a cookie written by the browser, expiring when the API says (about six weeks).
- **Cart per customer** is kept in this browser (localStorage). The cart you hold when you log in always wins: a guest cart with items is linked to the account and the saved cart is dropped (never merged, so nothing unseen gets ordered); with no guest items the saved cart comes back.
- **Errors:** validation errors show inline under the field; server, rate-limit and network errors show as a popup.
- **Phone number:** digits only, 9 to 13 digits, dashes added automatically (`0812-3456-7890`).
- **Delivery address:** required, up to 200 characters; checked in the form but not sent (see known issues).
- **Quantity** can be typed; minimum 1.
- **Design beyond Figma:** the shapes are rounded (Figma is square) and the motion, search and menus above are additions; each is described in [docs/DESIGN.md](docs/DESIGN.md).
- **Light mode** by default; the system setting is ignored and the navbar switch decides.

## Known issues and limitations

- Registering with an e-mail that is already used can get a 500 from the API instead of its "E-mail already taken" error (code 4).
- A customer's cart only comes back in the same browser: the API has no "get cart by customer" endpoint.
- The live API does not send `isPO` / `isPackaging` yet. The Pre-Order badge and the packaging filter on Home are ready for when it does.
- Group Order, FAQ, Forgot Password, Terms of Service, Privacy Policy and Edit Profile are "Coming soon" pages (no designs in Figma).
- The checkout API has no address field, so the delivery address is only checked in the form, not sent with the order.
- There is no logout or delete-cart endpoint: logout removes the cookie, and a placed order clears the local cart id.
- The API rate limits are strict (about 3 requests per few seconds); a burst of actions can get a "Too many requests" popup.
