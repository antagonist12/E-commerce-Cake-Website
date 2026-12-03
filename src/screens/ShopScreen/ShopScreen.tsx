import { ProductCard, type ProductCardProps } from "@/components/ProductCard/ProductCard"
import { cn } from "@/lib/utils"

import { styles } from "./ShopScreen.styles"

const PLACEHOLDER_IMAGE = "/images/home/product-placeholder.jpg"

/**
 * PLACEHOLDER products: names, prices, badges and notes copied from the Figma Shop frame,
 * all with the same dummy image. Phase API replaces this with products from the API
 * (GET /all-products); the layout below does not need to change.
 */
const PLACEHOLDER_PRODUCTS: ProductCardProps[] = [
  {
    name: "Red Velvet Cake",
    price: "900",
    badge: "Best Seller",
    note: "*Only available in Surabaya",
  },
  {
    name: "Red Velvet Christmas Edition",
    price: "850",
    badge: "Seasonal",
    note: "*Only available in Surabaya",
  },
  { name: "Chocolate Crunch Cake", price: "720" },
  { name: "Peach Oolong Cake", price: "560", badge: "Seasonal" },
].map((product) => ({
  ...product,
  imageUrl: PLACEHOLDER_IMAGE,
  imageAlt: "Placeholder product image",
  // PLACEHOLDER handle made from the name, e.g. "red-velvet-cake". The API gives the real one.
  href: `/products/${product.name.toLowerCase().replaceAll(" ", "-")}`,
}))

/** Shop page: title, a note about prices, and the grid of all products. */
export function ShopScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <ShopHeader />
      <ProductGrid products={PLACEHOLDER_PRODUCTS} />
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
  products: ProductCardProps[]
}

/** All products: 2 columns on mobile, 4 columns on desktop. */
function ProductGrid({ products }: ProductGridProps) {
  return (
    <ul className={cn(styles.grid, styles.gridDesktop)}>
      {products.map((product) => (
        <li key={product.name}>
          <ProductCard
            {...product}
            compactOnMobile
            imageSizes="(min-width: 1440px) 322px, (min-width: 1024px) 25vw, 50vw"
          />
        </li>
      ))}
    </ul>
  )
}
