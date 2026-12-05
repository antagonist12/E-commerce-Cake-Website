import Image from "next/image"
import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"
import { formatPrice } from "@/lib/price"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./ProductCard.styles"

export type ProductCardProps = {
  product: ProductSummary
  /** next/image `sizes`. */
  imageSizes?: string
  /** Smaller text on mobile, for two-column grids (Shop). */
  compactOnMobile?: boolean
  /** Place in the list: the fade-in after the skeleton is staggered by it. */
  enterIndex?: number
}

/** Stagger step and cap, so the whole list has faded in within about 300 ms. */
const ENTER_STAGGER_MS = 40
const ENTER_STAGGER_MAX_STEPS = 5

export function ProductCard({
  product,
  imageSizes = "(min-width: 1440px) 437px, 33vw",
  compactOnMobile = false,
  enterIndex = 0,
}: ProductCardProps) {
  const { handle, name, price, currencyCode, badge, note, image } = product
  const enterDelay = Math.min(enterIndex, ENTER_STAGGER_MAX_STEPS) * ENTER_STAGGER_MS

  return (
    <Link
      href={`/products/${handle}`}
      className={cn(styles.root({ compactOnMobile }), styles.enter)}
      style={{ animationDelay: `${enterDelay}ms` }}
    >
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
  compactOnMobile?: boolean
}

/** Builds the card's own invisible layout under one grey block, so its size always matches. */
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
