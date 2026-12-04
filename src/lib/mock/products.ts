/*
 * Dummy data. Replaced by API data in the API phase.
 *
 * Products for Home, Shop and Product Detail, all typed as `Product` (src/lib/product/types.ts).
 * Prices are numbers in thousands of rupiah and are formatted when shown (`formatPrice` in
 * `src/lib/price.ts`). Every product uses the same dummy photo.
 */
import type { Product } from "@/lib/product/types"

const DUMMY_IMAGE_URL = "/images/home/product-placeholder.jpg"

/** Photo for the Home and Shop cards. */
const PLACEHOLDER_IMAGES = [{ url: DUMMY_IMAGE_URL, altText: "Placeholder product image" }]

/** Turns a name into a handle, e.g. "Red Velvet Cake" → "red-velvet-cake". The API gives the real one. */
function toHandle(name: string) {
  return name.toLowerCase().replaceAll(" ", "-")
}

/**
 * Builds a product the way the list API (GET /all-products) gives it: no description and no
 * variants, those only come from the detail API.
 */
function listProduct(product: Pick<Product, "name" | "price" | "badge" | "note">): Product {
  return {
    ...product,
    handle: toHandle(product.name),
    description: "",
    images: PLACEHOLDER_IMAGES,
    variants: [],
  }
}

/**
 * Home "Our Signature Cakes": obviously fake names. The prices were "000" while they were text;
 * as numbers they use the first Shop prices instead, so the card shows a normal price.
 */
export const MOCK_HOME_PRODUCTS: Product[] = [
  listProduct({ name: "Placeholder Cake 1", price: 900, badge: "Badge" }),
  listProduct({ name: "Placeholder Cake 2", price: 850, badge: "Badge" }),
  listProduct({ name: "Placeholder Cake 3", price: 720 }),
]

/** Shop grid: names, prices, badges and notes copied from the Figma Shop frame. */
export const MOCK_SHOP_PRODUCTS: Product[] = [
  listProduct({
    name: "Red Velvet Cake",
    price: 900,
    badge: "Best Seller",
    note: "*Only available in Surabaya",
  }),
  listProduct({
    name: "Red Velvet Christmas Edition",
    price: 850,
    badge: "Seasonal",
    note: "*Only available in Surabaya",
  }),
  listProduct({ name: "Chocolate Crunch Cake", price: 720 }),
  listProduct({ name: "Peach Oolong Cake", price: 560, badge: "Seasonal" }),
]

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
