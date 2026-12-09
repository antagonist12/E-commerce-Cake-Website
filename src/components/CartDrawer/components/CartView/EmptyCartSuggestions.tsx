import Image from "next/image"
import Link from "next/link"
import { connection } from "next/server"

import { SheetClose } from "@/components/ui/sheet"
import { getProducts } from "@/lib/api/products/products"
import { withDemoBadge } from "@/lib/mock/demo-labels"
import { formatPrice } from "@/lib/price"
import type { ProductSummary } from "@/lib/product/product.types"

import { styles } from "./CartView.styles"

const SUGGESTION_COUNT = 3

/**
 * Not in Figma: up to three cakes (best sellers first) under the empty cart's SHOP NOW.
 * A server component handed to the cart panel (client) from the layout.
 * Shows nothing if the products can't load: the empty cart is complete without it.
 */
export async function EmptyCartSuggestions() {
  let products: ProductSummary[]
  try {
    products = await getProducts()
  } catch {
    // Wait for a real request, so a build-time API error is never baked into the page.
    await connection()
    return null
  }

  const cakes = products.filter((product) => !product.isPackaging).map(withDemoBadge)
  const bestSellers = cakes.filter((product) => product.badge === "Best Seller")
  const others = cakes.filter((product) => product.badge !== "Best Seller")
  const picks = [...bestSellers, ...others].slice(0, SUGGESTION_COUNT)
  if (picks.length === 0) return null

  return (
    <section aria-labelledby="empty-cart-suggestions" className={styles.suggestions}>
      <h3 id="empty-cart-suggestions" className={styles.suggestionsTitle}>
        Try our best sellers
      </h3>
      <ul className={styles.suggestionsList}>
        {picks.map((product) => (
          <li key={product.id}>
            {/* Closes the panel as it goes to the cake. */}
            <SheetClose asChild>
              <Link href={`/products/${product.handle}`} className={styles.suggestion}>
                <span className={styles.suggestionThumb}>
                  <Image
                    src={product.image.url}
                    alt=""
                    fill
                    sizes="56px"
                    className={styles.suggestionImage}
                  />
                </span>
                <span className={styles.suggestionName}>{product.name}</span>
                <span className={styles.suggestionPrice}>
                  {formatPrice(product.price, product.currencyCode)}
                </span>
              </Link>
            </SheetClose>
          </li>
        ))}
      </ul>
    </section>
  )
}
