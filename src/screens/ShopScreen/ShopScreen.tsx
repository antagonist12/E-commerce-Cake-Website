import { Suspense } from "react"
import { connection } from "next/server"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { ProductCardSkeleton } from "@/components/ProductCard/ProductCard"
import { Skeleton } from "@/components/ui/skeleton"
import { debugApi } from "@/lib/api/debug" // Debug: fakes a slow/failing API, see debug.ts
import { getApiErrorDetails } from "@/lib/api/errors"
import { getProducts } from "@/lib/api/products/products"
import { withDemoBadge, withDemoNote } from "@/lib/mock/demo-labels"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { ShopGridFrame, ShopProductGrid } from "./ShopProductGrid"
import { styles } from "./ShopScreen.styles"

/** Fills whole rows at 2, 3 and 4 columns. */
const SKELETON_CARD_COUNT = 12

/** next/image `sizes`: half the screen on mobile, a third on tablet, a quarter on desktop. */
const CARD_IMAGE_SIZES =
  "(min-width: 1440px) 322px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"

/** Only the grid waits for the API; the title shows at once. */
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

/** try/catch outside the cached `getProducts`: errors are not cached, TRY AGAIN refetches. */
async function ProductGridSection() {
  let products: ProductSummary[]

  try {
    // Debug (dev only, DEBUG_API): outside the cache, so it runs on every request.
    await debugApi()
    products = await getProducts()
  } catch (error) {
    // Wait for a real request, so a build-time API error is never baked into the page.
    await connection()
    return <ApiErrorDialog message={getApiErrorDetails(error).message} />
  }

  // Demo labels until the API sends them.
  const labelled = products.map((product) => withDemoBadge(withDemoNote(product)))
  return <ProductGrid products={labelled} />
}

type ProductGridProps = {
  products: ProductSummary[]
}

function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return <p className={styles.empty}>No cakes available right now. Please check back soon.</p>
  }

  return <ShopProductGrid products={products} imageSizes={CARD_IMAGE_SIZES} />
}

function ProductGridSkeleton() {
  return (
    <ShopGridFrame
      toolbar={
        <>
          <Skeleton aria-hidden className={styles.sortSkeleton} />
          <Skeleton aria-hidden className={styles.priceSkeleton} />
          <Skeleton aria-hidden className={styles.searchSkeleton} />
        </>
      }
    >
      <ul className={cn(styles.grid, styles.gridDesktop)}>
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <li key={index}>
            <ProductCardSkeleton compactOnMobile />
          </li>
        ))}
      </ul>
    </ShopGridFrame>
  )
}
