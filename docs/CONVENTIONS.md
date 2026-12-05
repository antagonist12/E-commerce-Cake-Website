# Code conventions

Agreed rules for this project. Change them only after agreeing first.

## 1. What goes where

| Folder                               | What                                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `src/components/`                    | UI only: components used in more than one place or on every page (Navbar, Footer, ProductCard)                            |
| `src/components/ui/`                 | shadcn components (see 5)                                                                                                 |
| `src/providers/`                     | Shared state: a Context plus its hook (`CartProvider` + `useCart()`, `DeliveryProvider`)                                  |
| `src/screens/<Name>/`                | One page. Sections used only on that page are written inside the screen file                                              |
| `src/config/site.ts`                 | Site-wide data: navbar links, footer columns, contact, copyright, `NavLink` type                                          |
| `src/lib/mock/`                      | Dummy data not yet replaced by the API (delivery slots, demo badges/notes per product handle)                             |
| `src/lib/price.ts`                   | `formatPrice`: the only place a price number becomes text                                                                 |
| `src/lib/<domain>/<domain>.types.ts` | Data shapes (domain types), e.g. `src/lib/product/product.types.ts` for `Product`                                         |
| `src/lib/api/`                       | The only code that calls the API: `client.ts` (`apiFetch`, shared by all domains), plus one folder per domain (see below) |

- A section used on one page only stays in that screen file (as JSX, or a small function in the
  same file when that reads better). No `sections/` folder. Move it to `src/components/` only
  once a second page needs it.
- No `*.constants.ts` files. Static page content (copy, image paths) is written directly in the
  screen file. Site-wide data goes in `src/config/site.ts`.
- Shared state (Context + hook) lives in `src/providers/<Name>/`, not in `components/`.
  `components/` is only for UI. A provider folder follows the same pattern
  (`CartProvider.tsx` + `CartProvider.utils.ts`).
- Dummy data lives in `src/lib/mock/` (`delivery.ts`, `demo-labels.ts`), never as a const inside a
  screen or provider. Each file starts with "Dummy data. Replaced by API data in the API phase."
  Small placeholders in the UI itself (a link to `#`) are marked `PLACEHOLDER` with a note.
- Prices are numbers in thousands of rupiah (`1100`, not `"1.100"`). Format them only when
  shown, with `formatPrice` from `src/lib/price.ts`.
- Data shapes (domain types) live in `src/lib/<domain>/<domain>.types.ts` (e.g.
  `product.types.ts`, `cart.types.ts`), the same naming as `*.utils.ts`. Component props describe
  what the component needs to show; app components may take a domain object
  (e.g. `<ProductCard product={product} />`).
- The API layer has one folder per domain: `src/lib/api/<domain>/<domain>.ts` (the service, e.g.
  `getProducts`, with its API → app mapper) and `<domain>.response.ts` (the raw response shapes,
  named with an `Api` prefix, e.g. `ApiProductListItem`). `src/lib/api/client.ts` is shared by
  all of them, and so is `src/lib/api/mappers.ts` (helpers used by more than one mapper, e.g.
  `toThousands`, `toSizeTitle`).
- Raw response types (`*.response.ts`) are used only inside `src/lib/api/`. Everything outside it
  (screens, components, providers) uses the domain types from `src/lib/<domain>/<domain>.types.ts`.

A shared component gets its own folder:

```
src/components/Navbar/
  Navbar.tsx          markup and layout only
  Navbar.styles.ts    Tailwind classes for this component
  Navbar.utils.ts     helpers or hooks for this component only (never inside the .tsx file)
```

Sub-components used by only one component may go in `<Component>/components/<Name>/`, with
the same folder pattern. Use this when a file gets long (about 300 lines or more):

```
src/components/CartDrawer/
  CartDrawer.tsx              the shell: the panel and which view shows
  CartDrawer.styles.ts        panel styles, plus the parts every view shares
  CartDrawer.utils.ts         helpers used by more than one view
  components/
    CartView/CartView.tsx + CartView.styles.ts
    CartItem/CartItem.tsx + CartItem.styles.ts + CartItem.utils.ts
    EditLineView/EditLineView.tsx + EditLineView.styles.ts
    DeliveryView/DeliveryView.tsx + DeliveryView.styles.ts
```

- A helper used by one sub-component moves into that sub-component's `.utils.ts`.
- A sub-component that imports its parent's styles names them on import:
  `import { styles as drawerStyles } from "../../CartDrawer.styles"`.
- Once a second component needs it, move it up to `src/components/`.

- No `index.ts`. Import the file directly:

  ```ts
  import { ProductCard } from "@/components/ProductCard/ProductCard"
  ```

- Use named exports (`export function ProductCard`), not default exports.

- Order imports by hand in four groups, with a blank line between groups: react/next →
  third-party packages → `@/` (project alias) → relative (`./`, `../`). Type imports stay in
  their group. Prettier does not sort imports, so keep this order when adding one.

## 2. Styles live in `.styles.ts`, not inline in JSX

`ProductCard.styles.ts`:

```ts
import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

export const styles = defineStyles({
  root: "flex flex-col gap-2",
  title: "font-heading text-2xl font-bold uppercase",
  price: "font-display text-3xl text-price",
  // State variants (active, disabled, ...) use cva in the same object.
  sizeOption: cva("h-20 border px-6 py-4", {
    variants: {
      selected: {
        true: "border-2 border-option-border-selected",
        false: "border-dashed border-option-border",
      },
    },
  }),
})
```

`ProductCard.tsx`:

```tsx
import { styles } from "./ProductCard.styles"

type ProductCardProps = {
  title: string
  price: string
  isSelected: boolean
}

export function ProductCard({ title, price, isSelected }: ProductCardProps) {
  return (
    <article className={styles.root}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.price}>{price}</p>
      <div className={styles.sizeOption({ selected: isSelected })} />
    </article>
  )
}
```

- The styles object is always called `styles`.
- Always wrap it in `defineStyles(...)`. It returns the object unchanged, but it lets Prettier
  sort the classes (Prettier skips plain objects) and lets TypeScript check the values.
- To merge classes from props, use `cn(styles.root, className)` from `@/lib/utils`.

### Mobile and desktop styles in separate keys

Mobile is the base. Desktop overrides (`lg:`, 1024px and up) go in a second key ending in
`Desktop`, and the component joins both with `cn()`. This way you can see at a glance which
classes are for mobile and which are for desktop.

```ts
export const styles = defineStyles({
  // Mobile: left 16, 40px from the bottom, 20/28.
  headline: "absolute bottom-10 left-4 text-xl leading-7 font-bold uppercase",
  // Desktop: top 556, 186px from the right, 30/40.
  headlineDesktop: "lg:top-[556px] lg:right-[186px] lg:bottom-auto lg:left-auto lg:text-3xl",
})
```

```tsx
<h1 className={cn(styles.headline, styles.headlineDesktop)}>...</h1>
```

Elements shown on one screen size only get a `MobileOnly` / `DesktopOnly` suffix
(`cakesShopButtonMobileOnly: "flex ... lg:hidden"`).

## 3. Screens hold the page

```
src/screens/HomeScreen/
  HomeScreen.tsx          the whole page: its sections and static content (dummy data comes from lib/mock)
  HomeScreen.styles.ts    styles for all sections, grouped per section with comments
```

## 4. Route files stay thin

`src/app/**/page.tsx` only returns the screen, plus `metadata` or params when needed:

```tsx
import { HomeScreen } from "@/screens/HomeScreen/HomeScreen"

export default function HomePage() {
  return <HomeScreen />
}
```

(`page.tsx` and `layout.tsx` use default exports because Next.js requires it.)

## 5. `src/components/ui/` belongs to shadcn

Generated by the shadcn CLI. Do not restructure it or move it into the folder-per-component
pattern. Small fixes inside a file are fine; note them in the commit message.

**Use the ui component whenever one exists.** Buttons (and links that look like buttons),
inputs, labels, tick boxes, text boxes, dropdowns, popovers, calendars, side panels: always
`Button`, `Input`, `Label`, `Checkbox`, `Textarea`, `Select`, `Popover`, `Calendar`, `Sheet`, not
a plain HTML element styled by hand. A link that looks like a button is
`<Button asChild variant="..."><Link href="...">...</Link></Button>`.

**Design looks go into variants in `ui/*`**, not into long class strings repeated at each use.
For example `<Button variant="primary" size="cta-lg">`. When you add or change a variant:

- mark it in the file with a `Union Bakery change (not from shadcn)` comment, and
- add it to "Changes to shadcn components" in `docs/DESIGN.md`.

A small layout class at the place of use (`w-full`, `hidden lg:flex`, a text color) is fine.
Elements with no shadcn match (product card, size options) stay as they are.

## 6. Naming

| What                                   | Style           | Example                                     |
| -------------------------------------- | --------------- | ------------------------------------------- |
| Component and screen folders and files | PascalCase      | `ProductCard/ProductCard.tsx`               |
| Styles object                          | always `styles` | `export const styles = defineStyles({...})` |
| Helpers in `lib/`                      | camelCase       | `lib/price.ts`                              |

## 7. Props get a named type

Never write the props type inline. Declare a named type `<ComponentName>Props` right above
the component (above its doc comment), and destructure the props:

```tsx
type SignatureCakesSectionProps = {
  products: ProductSummary[]
}

function SignatureCakesSection({ products }: SignatureCakesSectionProps) {
```

Export the type only when another file needs it (e.g. `ProductCardProps`).

## 8. Colors and fonts only through tokens

Use semantic tokens from `src/app/globals.css`: `bg-primary`, `text-foreground`, `text-price`,
`font-display`, and so on. No hex values or arbitrary colors (`bg-[#3F4B1F]`) in components.
Need a new color? Add a token in `globals.css` first. See `docs/DESIGN.md` for the full list.

## 9. Formatting

Run `npm run format` before committing. `npm run format:check`, `npm run lint` and
`npm run build` must pass.

Line endings are always LF. `.gitattributes` (`* text=auto eol=lf`) makes Git write LF on every
computer, even on Windows with `core.autocrlf=true`, so Prettier and `git status` agree.

## 10. Comments

Short and to the point; the code and git history carry the rest.

- Explain **why**, not what. If the name already says it, write no comment.
- JSDoc on functions and components: 1–3 lines, one sentence plus any important gotcha. Keep
  `@example` only on utils whose input/output the name doesn't make obvious (e.g. `formatPhone`,
  `toThousands`, `getApiErrorDetails`), at most two.
- No history: no test dates, phase numbers, "previously…" or "not used yet". Git keeps that.
- Long design rationale goes to `docs/DESIGN.md` or `docs/ARCHITECTURE.md`; the code keeps one
  line and a pointer, e.g. `// Not in Figma, see DESIGN.md "Cart"`.
- Do keep API quirks, briefly: they matter most to a new developer (e.g. `data: null` instead
  of an error, a new cart when the old one expired, a bad token accepted silently, rate limits).
- Section and inline comments: one line where possible; drop the obvious ones.
