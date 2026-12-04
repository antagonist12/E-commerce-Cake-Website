import type { ProductImage } from "@/lib/product/product.types"

/** One line in the cart: a product variant with its quantity (same shape as an API cart line). */
export type CartLine = {
  id: string
  /** Product slug, e.g. "red-velvet-cake". */
  productHandle: string
  productName: string
  variantId: string
  /** e.g. "20 cm" */
  variantTitle: string
  /** Price of one item, in thousands of rupiah (800 = "800"). */
  price: number
  quantity: number
  image: ProductImage
  cakeWording?: string
  greetingCard?: string
}

/** What Add to Cart sends: a cart line without its id (the cart gives it one). */
export type NewCartLine = Omit<CartLine, "id">
