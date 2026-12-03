import Image from "next/image"
import Link from "next/link"

import { styles } from "./ProductCard.styles"

export type ProductCardProps = {
  name: string
  /** Shown exactly as given, e.g. "900" (thousands of rupiah, as in the design). */
  price: string
  imageUrl: string
  imageAlt: string
  href: string
  /** Optional label on the image, e.g. "Best Seller". */
  badge?: string
  /** Optional small italic note under the name and price, e.g. "*Only available in Surabaya". */
  note?: string
  /** Value for next/image `sizes`, so the browser downloads the right image width. */
  imageSizes?: string
  /** Smaller text on mobile, for two-column grids (Shop). Desktop size stays the same. */
  compactOnMobile?: boolean
}

/** Square product image with name and price below. Used on Home and Shop. */
export function ProductCard({
  name,
  price,
  imageUrl,
  imageAlt,
  href,
  badge,
  note,
  imageSizes = "(min-width: 1440px) 437px, 33vw",
  compactOnMobile = false,
}: ProductCardProps) {
  return (
    <Link href={href} className={styles.root({ compactOnMobile })}>
      <div className={styles.imageWrapper}>
        <Image src={imageUrl} alt={imageAlt} fill sizes={imageSizes} className={styles.image} />

        {badge && <span className={styles.badge}>{badge}</span>}
      </div>

      <div>
        <div className={styles.info}>
          <h3 className={styles.name({ compactOnMobile })}>{name}</h3>
          <p className={styles.price({ compactOnMobile })}>{price}</p>
        </div>
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </Link>
  )
}
