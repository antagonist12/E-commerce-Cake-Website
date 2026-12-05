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

/** Figma "Terms & Conditions", the same for every product. */
const TERMS = [
  "Please allow up to 2 hours for preparation before dispatch.",
  "Minimum purchase of IDR 350,000 (subtotal) for slice cake is required for delivery.",
  "Delivery is available with a flat fare of IDR 25,000 (DKI Jakarta, Alam Sutera, BSD, Gading Serpong & Karawaci), IDR 125,000 (Depok, Tangerang & Bekasi), IDR 250,000 (Bogor) & IDR 50,000 (Surabaya).",
  "Please note: our cakes may contain allergens such as nuts, dairy, and gluten.",
  "Cancellations may be accommodated for orders that have not yet been dispatched or scheduled for same-day delivery. Please allow up to 14 working days for the refund process",
]

type ProductDetailScreenProps = {
  /** Still a Promise (Next 16), awaited inside `<Suspense>`. */
  params: Promise<{ handle: string }>
}

/** Server component; only the interactive part (size, notes, quantity) is ProductPurchaseForm. */
export function ProductDetailScreen({ params }: ProductDetailScreenProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailSection params={params} />
    </Suspense>
  )
}

/** try/catch outside the cached `getProduct`: errors are not cached, TRY AGAIN refetches. */
async function ProductDetailSection({ params }: ProductDetailScreenProps) {
  const { handle } = await params
  let product: Product | null

  try {
    // Debug (dev only, DEBUG_API): outside the cache, so it runs on every request.
    await debugApi()
    product = await getProduct(handle)
  } catch (error) {
    // Wait for a real request, so a build-time API error is never baked into the page.
    await connection()
    return (
      <>
        <Breadcrumb />
        <ApiErrorDialog message={getApiErrorDetails(error).message} />
      </>
    )
  }

  if (!product) notFound()

  // Demo labels until the API sends them.
  return <ProductDetail product={withDemoBadge(withDemoNote(product))} />
}

type ProductDetailProps = {
  product: Product
}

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

/** Same layout as the page, so nothing jumps when the product arrives. */
function ProductDetailSkeleton() {
  return (
    <>
      <Breadcrumb>
        <Skeleton aria-hidden className={styles.skeletonBreadcrumbName} />
      </Breadcrumb>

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

function SkeletonNoteRow() {
  return (
    <div className={styles.skeletonNoteRow}>
      <Skeleton className={styles.skeletonLabel} />
      <Skeleton className={styles.skeletonHint} />
    </div>
  )
}

type BreadcrumbProps = {
  /** Leave out to show only HOME • SHOP. */
  children?: ReactNode
}

/** Also on mobile (Figma: desktop only), see DESIGN.md "Product detail". */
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
