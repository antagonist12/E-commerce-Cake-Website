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
  /** Currency of `price` from the API, e.g. "IDR". */
  currencyCode: string
  quantity: number
  /** False when this size can no longer be bought (from `merchandise.availableForSale`). */
  availableForSale: boolean
  image: ProductImage
  cakeWording?: string
  greetingCard?: string
}

/** What Add to Cart sends: the size (variant), how many, and the optional notes. */
export type NewCartLine = Pick<CartLine, "variantId" | "quantity" | "cakeWording" | "greetingCard">

/** What Edit Cart can change on a line. A note set to undefined is removed. */
export type CartLineChanges = Pick<CartLine, "quantity" | "cakeWording" | "greetingCard">

/** The customer a cart belongs to (API `buyerIdentity.customer`). */
export type CartBuyer = {
  email: string
  firstName?: string
  lastName?: string
}

/** The whole cart, as every cart API call returns it. */
export type Cart = {
  /** Cart id from the API, including its "?key=..." part. Saved in localStorage. */
  id: string
  lines: CartLine[]
  /** Subtotal from the API, in thousands of rupiah. */
  subtotal: number
  /** Currency of `subtotal` from the API, e.g. "IDR". */
  currencyCode: string
  /** Who the cart belongs to; null for a guest cart (or when the API leaves it out). */
  buyer: CartBuyer | null
}
