import { Suspense, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { connection } from "next/server"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { Skeleton } from "@/components/ui/skeleton"
import { debugApi } from "@/lib/api/debug" // Debug: fakes a slow/failing API, see debug.ts
import { getApiErrorDetails } from "@/lib/api/errors"
import { getProduct } from "@/lib/api/products/products"
import { withDemoBadge, withDemoNote } from "@/lib/mock/demo-labels"
import type { Product } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./ProductDetailScreen.styles"
import { ProductPurchaseForm } from "./ProductPurchaseForm"

/** Terms shown on every product (Figma "Terms & Conditions"). */
const TERMS = [
  "Please allow up to 2 hours for preparation before dispatch.",
  "Minimum purchase of IDR 350,000 (subtotal) for slice cake is required for delivery.",
  "Delivery is available with a flat fare of IDR 25,000 (DKI Jakarta, Alam Sutera, BSD, Gading Serpong & Karawaci), IDR 125,000 (Depok, Tangerang & Bekasi), IDR 250,000 (Bogor) & IDR 50,000 (Surabaya).",
  "Please note: our cakes may contain allergens such as nuts, dairy, and gluten.",
  "Cancellations may be accommodated for orders that have not yet been dispatched or scheduled for same-day delivery. Please allow up to 14 working days for the refund process",
]

type ProductDetailScreenProps = {
  /**
   * The route params from `page.tsx`, still a Promise (Next 16). `handle` is the product slug
   * from the URL, e.g. "red-velvet-cake". Awaited inside `<Suspense>` (see ProductDetailSection).
   */
  params: Promise<{ handle: string }>
}

/**
 * Product detail page: breadcrumb, product photo on the left (top on mobile), and the product
 * info with size, notes, terms and the quantity bar on the right.
 *
 * The product comes from the API, so the page sits in a `<Suspense>` boundary: grey placeholder
 * shapes show until the product is ready.
 *
 * This file stays a server component. Only the parts that react to clicks (size, notes,
 * quantity) live in ProductPurchaseForm, which is a client component.
 */
export function ProductDetailScreen({ params }: ProductDetailScreenProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailSection params={params} />
    </Suspense>
  )
}

/**
 * Gets the product on the server, then shows the page. Same pattern as Home and Shop.
 *
 * - No product with this handle: `notFound()` shows `app/products/[handle]/not-found.tsx`.
 * - API error: the try/catch is outside `getProduct` on purpose, so the error is not cached and
 *   TRY AGAIN asks the API again. Behind the popup only the breadcrumb is shown.
 */
async function ProductDetailSection({ params }: ProductDetailScreenProps) {
  const { handle } = await params
  let product: Product | null

  try {
    // Debug: only does something in `npm run dev` with DEBUG_API set in .env.local (slow, 429,
    // 500). Outside the cached getProducts/getProduct, so it runs on every request.
    await debugApi()
    product = await getProduct(handle)
  } catch (error) {
    // Wait for a real visitor before showing the popup, so an API error during `next build`
    // is never saved into a prebuilt page.
    await connection()
    return (
      <>
        <Breadcrumb />
        <ApiErrorDialog message={getApiErrorDetails(error).message} />
      </>
    )
  }

  if (!product) notFound()

  // Demo labels until the API sends them (see lib/mock/demo-labels.ts).
  return <ProductDetail product={withDemoBadge(withDemoNote(product))} />
}

type ProductDetailProps = {
  product: Product
}

/** The page itself, once the product is here. */
function ProductDetail({ product }: ProductDetailProps) {
  const image = product.images[0]

  return (
    <>
      <Breadcrumb>{product.name}</Breadcrumb>

      <div className={cn(styles.root, styles.rootDesktop)}>
        <div className={cn(styles.imageWrapper, styles.imageWrapperDesktop)}>
          <Image
            src={image.url}
            alt={image.altText}
            fill
            priority
            sizes="(min-width: 1440px) 708px, (min-width: 1024px) 50vw, 100vw"
            className={styles.image}
          />
        </div>

        <div className={cn(styles.details, styles.detailsDesktop)}>
          <ProductPurchaseForm product={product}>
            <TermsSection />
          </ProductPurchaseForm>
        </div>
      </div>
    </>
  )
}

/**
 * Shown while the product loads: the same layout with grey shapes in place of each part, top to
 * bottom in the same order (badge, title and price, description, cake size, the two notes,
 * terms). The quantity bar is left out. The breadcrumb links are real; only the product name is
 * a grey line.
 */
function ProductDetailSkeleton() {
  return (
    <>
      <Breadcrumb>
        <Skeleton aria-hidden className={styles.skeletonBreadcrumbName} />
      </Breadcrumb>

      {/* aria-hidden: grey shapes mean nothing to a screen reader. */}
      <div aria-hidden className={cn(styles.root, styles.rootDesktop)}>
        <div className={cn(styles.imageWrapper, styles.imageWrapperDesktop)}>
          <Skeleton className={styles.skeletonImage} />
        </div>

        <div className={cn(styles.details, styles.detailsDesktop)}>
          <Skeleton className={styles.skeletonBadge} />
          <div className={cn(styles.titleRow, styles.titleRowDesktop)}>
            <Skeleton className={styles.skeletonTitle} />
            <Skeleton className={styles.skeletonPrice} />
          </div>
          <div className={styles.skeletonLines}>
            <Skeleton className={styles.skeletonLineFull} />
            <Skeleton className={styles.skeletonLineShort} />
          </div>

          <hr className={styles.divider} />

          <div className={cn(styles.sizeSection, styles.sizeSectionDesktop)}>
            <Skeleton className={styles.skeletonLabel} />
            <Skeleton className={cn(styles.skeletonSizes, styles.skeletonSizesDesktop)} />
          </div>

          <hr className={styles.dashedDivider} />
          <SkeletonNoteRow />
          <hr className={styles.dashedDivider} />
          <SkeletonNoteRow />
          <hr className={cn(styles.notesEndDivider, styles.notesEndDividerDesktop)} />

          <div className={styles.terms}>
            <Skeleton className={styles.skeletonLabel} />
            <div className={styles.skeletonLines}>
              <Skeleton className={styles.skeletonLineFull} />
              <Skeleton className={styles.skeletonLineFull} />
              <Skeleton className={styles.skeletonLineFull} />
              <Skeleton className={styles.skeletonLineShort} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/** Grey stand-in for a "Add Cake Wording" / "Add Greeting Card" row: a label and its hint. */
function SkeletonNoteRow() {
  return (
    <div className={styles.skeletonNoteRow}>
      <Skeleton className={styles.skeletonLabel} />
      <Skeleton className={styles.skeletonHint} />
    </div>
  )
}

type BreadcrumbProps = {
  /** The last item: the product name, or a grey line while loading. Leave out to show only HOME • SHOP. */
  children?: ReactNode
}

/**
 * HOME • SHOP • PRODUCT bar, sticky under the navbar. Figma shows it on desktop only; Adit
 * asked for it on mobile too.
 */
function Breadcrumb({ children }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn(styles.breadcrumb, styles.breadcrumbDesktop)}>
      <ol className={cn(styles.breadcrumbList, styles.breadcrumbListDesktop)}>
        <li className={styles.breadcrumbItem}>
          <Link href="/" className={styles.breadcrumbLink}>
            Home
          </Link>
        </li>
        <li aria-hidden className={styles.breadcrumbItem}>
          •
        </li>
        <li className={styles.breadcrumbItem}>
          <Link href="/shop" className={styles.breadcrumbLink}>
            Shop
          </Link>
        </li>
        {children && (
          <>
            <li aria-hidden className={styles.breadcrumbItem}>
              •
            </li>
            <li
              aria-current="page"
              title={typeof children === "string" ? children : undefined}
              className={styles.breadcrumbCurrent}
            >
              {children}
            </li>
          </>
        )}
      </ol>
    </nav>
  )
}

/** Terms & conditions list. Static text, so it is rendered on the server. */
function TermsSection() {
  return (
    <section className={styles.terms}>
      <h2 className={styles.sectionLabel}>Terms &amp; Conditions</h2>
      <ul className={styles.termsList}>
        {TERMS.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ul>
    </section>
  )
}
