import { ProductCard } from "@/components/ProductCard/ProductCard"
import { MOCK_SHOP_PRODUCTS } from "@/lib/mock/products"
import type { Product } from "@/lib/product/types"
import { cn } from "@/lib/utils"

import { styles } from "./ShopScreen.styles"

/** Shop page: title, a note about prices, and the grid of all products. */
export function ShopScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <ShopHeader />
      <ProductGrid products={MOCK_SHOP_PRODUCTS} />
    </div>
  )
}

/** Page title with the small italic note below it. */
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

type ProductGridProps = {
  products: Product[]
}

/** All products: 2 columns on mobile, 4 columns on desktop. */
function ProductGrid({ products }: ProductGridProps) {
  return (
    <ul className={cn(styles.grid, styles.gridDesktop)}>
      {products.map((product) => (
        <li key={product.handle}>
          <ProductCard
            product={product}
            compactOnMobile
            imageSizes="(min-width: 1440px) 322px, (min-width: 1024px) 25vw, 50vw"
          />
        </li>
      ))}
    </ul>
  )
}
