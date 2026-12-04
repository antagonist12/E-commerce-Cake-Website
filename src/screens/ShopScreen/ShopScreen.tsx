import { Suspense, type ReactNode } from "react"
import { connection } from "next/server"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard/ProductCard"
import { ApiError } from "@/lib/api/client"
import { getProducts } from "@/lib/api/products/products"
import type { ProductSummary } from "@/lib/product/product.types"
import { withDemoBadges, type DemoBadges } from "@/lib/product/product.utils"
import { cn } from "@/lib/utils"

import { styles } from "./ShopScreen.styles"

/** How many grey placeholder cards the grid shows while the products load (two desktop rows). */
const SKELETON_CARD_COUNT = 8

/** Demo badges: the API sends no bestseller/seasonal yet. Remove when it does. */
const SHOP_DEMO_BADGES: DemoBadges = {
  1: "Best Seller",
  3: "Seasonal",
  4: "Best Seller",
  6: "Seasonal",
  8: "Best Seller",
  9: "Seasonal",
}

/**
 * Note under the first products, as in the Figma Shop frame. The API has no field for this yet,
 * so it is set here by hand on the first `SURABAYA_ONLY_COUNT` products.
 */
const SURABAYA_ONLY_NOTE = "*Only available in Surabaya"
const SURABAYA_ONLY_COUNT = 2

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
    products = await getProducts()
  } catch (error) {
    // Wait for a real visitor before showing the popup. Without this, an API error during
    // `next build` would be saved into the prebuilt Shop page and shown to everyone.
    await connection()
    return <ApiErrorDialog status={error instanceof ApiError ? error.status : undefined} />
  }

  return <ProductGrid products={withDemoBadges(withSurabayaNotes(products), SHOP_DEMO_BADGES)} />
}

/** Adds the "Only available in Surabaya" note to the first products (see SURABAYA_ONLY_NOTE). */
function withSurabayaNotes(products: ProductSummary[]): ProductSummary[] {
  return products.map((product, index) =>
    index < SURABAYA_ONLY_COUNT ? { ...product, note: SURABAYA_ONLY_NOTE } : product
  )
}

type ProductGridProps = {
  products: ProductSummary[]
}

/** All products: 2 columns on mobile, 4 columns on desktop. */
function ProductGrid({ products }: ProductGridProps) {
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
  return <ul className={cn(styles.grid, styles.gridDesktop)}>{children}</ul>
}
