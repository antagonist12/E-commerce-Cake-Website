import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { styles } from "./ProductNotFoundScreen.styles"

/**
 * "Product not found" page: a short message and a button back to the shop. Not in Figma; the
 * title and button use the same styles as the Shop title and the site's primary buttons.
 */
export function ProductNotFoundScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <h1 className={cn(styles.title, styles.titleDesktop)}>Product not found</h1>
      <p className={styles.message}>
        This cake may have been removed or the link is wrong. Have a look at our other cakes.
      </p>
      <Button asChild variant="primary" size="cta" className={styles.button}>
        <Link href="/shop">Back to Shop</Link>
      </Button>
    </div>
  )
}
