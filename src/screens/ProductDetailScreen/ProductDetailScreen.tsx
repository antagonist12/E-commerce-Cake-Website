import Image from "next/image"
import Link from "next/link"

import { MOCK_PRODUCT_DETAIL } from "@/lib/mock/products"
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

/**
 * Product detail page: breadcrumb, product photo on the left (top on mobile),
 * and the product info with size, notes, terms and the quantity bar on the right.
 *
 * This file stays a server component. Only the parts that react to clicks (size, notes,
 * quantity) live in ProductPurchaseForm, which is a client component.
 */
export function ProductDetailScreen() {
  // Dummy data for now; the API phase looks the product up by the `handle` in the URL.
  const product = MOCK_PRODUCT_DETAIL
  const image = product.images[0]

  return (
    <>
      <Breadcrumb productName={product.name} />

      <div className={cn(styles.root, styles.rootDesktop)}>
        <div className={styles.imageWrapper}>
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

type BreadcrumbProps = {
  productName: string
}

/**
 * HOME • SHOP • PRODUCT bar, sticky under the navbar. Figma shows it on desktop only; Adit
 * asked for it on mobile too.
 */
function Breadcrumb({ productName }: BreadcrumbProps) {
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
        <li aria-hidden className={styles.breadcrumbItem}>
          •
        </li>
        <li aria-current="page" title={productName} className={styles.breadcrumbCurrent}>
          {productName}
        </li>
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
