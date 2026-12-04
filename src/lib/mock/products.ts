/*
 * Dummy data. Replaced by API data in the API phase.
 *
 * The product for Product Detail (`Product`). Home and Shop already get their products from
 * the API.
 * Prices are numbers in thousands of rupiah and are formatted when shown (`formatPrice` in
 * `src/lib/price.ts`).
 */
import type { Product } from "@/lib/product/product.types"

const DUMMY_IMAGE_URL = "/images/home/product-placeholder.jpg"

/** Product Detail: text copied from the Figma "Product Detail" frame. Shown for every handle. */
export const MOCK_PRODUCT_DETAIL: Product = {
  handle: "red-velvet-cake",
  name: "Red Velvet Cake",
  price: 900,
  description: "Red velvet sponge, cream cheese, nougat, rum",
  badge: "Best Seller",
  images: [{ url: DUMMY_IMAGE_URL, altText: "Red Velvet Cake" }],
  variants: [
    { id: "18cm", title: "18 cm", price: 750, availableForSale: true },
    { id: "20cm", title: "20 cm", price: 900, availableForSale: true },
    { id: "24cm", title: "24 cm", price: 1100, availableForSale: false },
    { id: "slice", title: "Slice", price: 85, availableForSale: true },
  ],
}
