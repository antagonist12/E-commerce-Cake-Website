import Image from "next/image"
import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"
import { formatPrice } from "@/lib/price"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./ProductCard.styles"

export type ProductCardProps = {
  product: ProductSummary
  /** Value for next/image `sizes`, so the browser downloads the right image width. */
  imageSizes?: string
  /** Smaller text on mobile, for two-column grids (Shop). Desktop size stays the same. */
  compactOnMobile?: boolean
}

/**
 * Square product image with name and price below. Used on Home and Shop.
 * The link (/products/{handle}) and the photo come from the product.
 */
export function ProductCard({
  product,
  imageSizes = "(min-width: 1440px) 437px, 33vw",
  compactOnMobile = false,
}: ProductCardProps) {
  const { handle, name, price, currencyCode, badge, note, image } = product

  return (
    <Link href={`/products/${handle}`} className={styles.root({ compactOnMobile })}>
      <div className={styles.imageWrapper}>
        <Image
          src={image.url}
          alt={image.altText}
          fill
          sizes={imageSizes}
          className={styles.image}
        />

        {badge && <span className={styles.badge}>{badge}</span>}
      </div>

      <div>
        <div className={styles.info}>
          <h3 className={styles.name({ compactOnMobile })}>{name}</h3>
          <p className={styles.price({ compactOnMobile })}>{formatPrice(price, currencyCode)}</p>
        </div>
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </Link>
  )
}

type ProductCardSkeletonProps = {
  /** Same as on ProductCard, so the skeleton matches the card it stands in for. */
  compactOnMobile?: boolean
}

/**
 * A grey placeholder exactly the size of a ProductCard, shown while products load.
 *
 * Instead of guessing a height, it builds the card's layout with the card's own styles (square
 * photo area, then a row with an empty name and price) but shows nothing of it, and lays one
 * grey block over the whole thing. So the width and height always match the real card, and the
 * page does not jump when the cards arrive.
 */
export function ProductCardSkeleton({ compactOnMobile = false }: ProductCardSkeletonProps) {
  return (
    <div aria-hidden className={cn(styles.root({ compactOnMobile }), styles.skeletonRoot)}>
      <div className={styles.imageWrapper} />
      <div className={styles.info}>
        {/* A non-breaking space gives each line the real text height. */}
        <span className={styles.name({ compactOnMobile })}>&nbsp;</span>
        <span className={styles.price({ compactOnMobile })}>&nbsp;</span>
      </div>
      <Skeleton className={styles.skeletonBlock} />
    </div>
  )
}
