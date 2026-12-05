import { Suspense, type ReactNode } from "react"
import { connection } from "next/server"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard/ProductCard"
import { debugApi } from "@/lib/api/debug" // Debug: fakes a slow/failing API, see debug.ts
import { getApiErrorDetails } from "@/lib/api/errors"
import { getProducts } from "@/lib/api/products/products"
import { withDemoBadge, withDemoNote } from "@/lib/mock/demo-labels"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./ShopScreen.styles"

/** How many grey placeholder cards the grid shows while the products load (two desktop rows). */
const SKELETON_CARD_COUNT = 8

/** Width of a card image, for next/image `sizes`: half the screen on mobile, a quarter on desktop. */
const CARD_IMAGE_SIZES = "(min-width: 1440px) 322px, (min-width: 1024px) 25vw, 50vw"

/**
 * Shop page: title, a note about prices, and the grid of all products.
 *
 * Only the grid needs API data. It sits in a `<Suspense>` boundary, so the title shows straight
 * away and the grid shows grey placeholder cards until the products are ready.
 */
export function ShopScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <ShopHeader />
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductGridSection />
      </Suspense>
    </div>
  )
}

/** Page title with the small italic note below it. */
function ShopHeader() {
  return (
    <header className={styles.header}>
      <h1 className={cn(styles.title, styles.titleDesktop)}>Handcrafted Signature Cakes</h1>
      <p className={cn(styles.priceNote, styles.priceNoteDesktop)}>
        *All prices shown are in thousands of rupiah
      </p>
    </header>
  )
}

/**
 * Gets the products on the server, then shows the grid. Same pattern as "Our Signature Cakes" on
 * Home, and the same `getProducts`, so both pages share one cached copy of the list.
 *
 * The try/catch is outside `getProducts` on purpose: an error thrown inside the cached function
 * is not stored, so the next visit (or TRY AGAIN) asks the API again. On error only the popup is
 * shown (it opens on top of the page, so it takes no space here); after CLOSE the title stays and
 * the grid is simply not there.
 */
async function ProductGridSection() {
  let products: ProductSummary[]

  try {
    // Debug: only does something in `npm run dev` with DEBUG_API set in .env.local (slow, 429,
    // 500). Outside the cached getProducts/getProduct, so it runs on every request.
    await debugApi()
    products = await getProducts()
  } catch (error) {
    // Wait for a real visitor before showing the popup. Without this, an API error during
    // `next build` would be saved into the prebuilt Shop page and shown to everyone.
    await connection()
    return <ApiErrorDialog message={getApiErrorDetails(error).message} />
  }

  // Demo labels until the API sends them (see lib/mock/demo-labels.ts).
  const labelled = products.map((product) => withDemoBadge(withDemoNote(product)))
  return <ProductGrid products={labelled} />
}

type ProductGridProps = {
  products: ProductSummary[]
}

/** All products: 2 columns on mobile, 4 columns on desktop. A short message when there are none. */
function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return <p className={styles.empty}>No cakes available right now. Please check back soon.</p>
  }

  return (
    <ProductGridFrame>
      {products.map((product) => (
        <li key={product.handle}>
          <ProductCard product={product} compactOnMobile imageSizes={CARD_IMAGE_SIZES} />
        </li>
      ))}
    </ProductGridFrame>
  )
}

/** Shown while the products load: the same grid with grey boxes instead of the cards. */
function ProductGridSkeleton() {
  return (
    <ProductGridFrame>
      {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
        <li key={index}>
          <ProductCardSkeleton compactOnMobile />
        </li>
      ))}
    </ProductGridFrame>
  )
}

type ProductGridFrameProps = {
  /** The list items: product cards, or grey boxes while loading. */
  children: ReactNode
}

/** The grid the real cards and the skeleton share, so both have the same columns and spacing. */
function ProductGridFrame({ children }: ProductGridFrameProps) {
  return (
    <section aria-labelledby="shop-products-title">
      {/* Screen readers only: keeps the headings in order (h1 page title → h2 → h3 cards). */}
      <h2 id="shop-products-title" className="sr-only">
        All cakes
      </h2>
      <ul className={cn(styles.grid, styles.gridDesktop)}>{children}</ul>
    </section>
  )
}
