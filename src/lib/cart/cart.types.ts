import type { ProductImage } from "@/lib/product/product.types"

/** One line in the cart: a product variant with its quantity, as the cart API returns it. */
export type CartLine = {
  /** Cart line id from the API, e.g. "gid://shopify/CartLine/...?cart=...". */
  id: string
  productName: string
  variantId: string
  /** e.g. "20 cm". Undefined for a product without sizes (nothing is shown then). */
  variantTitle?: string
  /** Price of one item, in thousands of rupiah (800 = "800"). */
  price: number
  quantity: number
  image: ProductImage
  cakeWording?: string
  greetingCard?: string
}

/** What Add to Cart sends: the size (variant), how many, and the optional notes. */
export type NewCartLine = Pick<CartLine, "variantId" | "quantity" | "cakeWording" | "greetingCard">

/** What Edit Cart can change on a line. A note set to undefined is removed. */
export type CartLineChanges = Pick<CartLine, "quantity" | "cakeWording" | "greetingCard">

/** The whole cart, as every cart API call returns it. */
export type Cart = {
  /** Cart id from the API, including its "?key=..." part. Saved in localStorage. */
  id: string
  lines: CartLine[]
  /** Subtotal from the API, in thousands of rupiah. */
  subtotal: number
}
