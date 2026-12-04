import Image from "next/image"
import Link from "next/link"

import { formatPrice } from "@/lib/price"
import type { Product } from "@/lib/product/types"

import { styles } from "./ProductCard.styles"

export type ProductCardProps = {
  product: Product
  /** Value for next/image `sizes`, so the browser downloads the right image width. */
  imageSizes?: string
  /** Smaller text on mobile, for two-column grids (Shop). Desktop size stays the same. */
  compactOnMobile?: boolean
}

/**
 * Square product image with name and price below. Used on Home and Shop.
 * The link (/products/{handle}) and the photo (the product's first image) come from the product.
 */
export function ProductCard({
  product,
  imageSizes = "(min-width: 1440px) 437px, 33vw",
  compactOnMobile = false,
}: ProductCardProps) {
  const { handle, name, price, badge, note } = product
  const image = product.images[0]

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
          <p className={styles.price({ compactOnMobile })}>{formatPrice(price)}</p>
        </div>
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </Link>
  )
}
