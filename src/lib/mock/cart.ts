/*
 * Dummy data. Replaced by API data in the API phase.
 *
 * What the cart holds when the site opens: the two items from the Figma "Add to Cart" frame,
 * so the cart is not empty while testing.
 */
import type { CartLine } from "@/lib/cart/cart.types"

export const MOCK_CART_LINES: CartLine[] = [
  {
    id: "line-1",
    productHandle: "red-velvet-cake",
    productName: "Red Velvet Cake",
    variantId: "20cm",
    variantTitle: "20 cm",
    price: 800,
    quantity: 1,
    image: { url: "/images/home/product-placeholder.jpg", altText: "Red Velvet Cake" },
    cakeWording: "Happy Birthday!",
  },
  {
    id: "line-2",
    productHandle: "peach-oolong-cake",
    productName: "Peach Oolong Cake",
    variantId: "20cm",
    variantTitle: "20 cm",
    price: 560,
    quantity: 1,
    image: { url: "/images/home/product-placeholder.jpg", altText: "Peach Oolong Cake" },
  },
]
