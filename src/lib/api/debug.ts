// Debug: lets the loading skeletons and error popups be checked by hand. Only active in
// `npm run dev` with DEBUG_API set; does nothing in a production build. Called from HomeScreen,
// ShopScreen and ProductDetailScreen.
import { connection } from "next/server"

import { ApiError } from "./client"

/**
 * Fakes a slow or failing API so the loading skeletons and the error popup can be checked by
 * hand on Home ("Our Signature Cakes"), Shop (the product grid) and Product detail.
 * Set DEBUG_API in `.env.local` and restart `npm run dev`:
 * - "slow": wait 3 seconds before loading (shows the skeleton)
 * - "429": fail with 429 (popup "Too many requests. Please try again in a moment.")
 * - "500": fail with 500 (popup "Something went wrong. Please try again.")
 * Does nothing outside `npm run dev`, or when the variable is empty or not set.
 * Called before `getProducts` / `getProduct`, outside them, so nothing here is cached.
 */
export async function debugApi() {
  if (process.env.NODE_ENV !== "development") return

  const mode = process.env.DEBUG_API
  if (mode === "slow") {
    // A cached page is prebuilt, so Next would wait for the whole page and never send the
    // skeleton. connection() makes the section render per request, so Next sends the page with
    // the skeleton first and streams the cards in after the 3 seconds.
    await connection()
    await new Promise((resolve) => setTimeout(resolve, 3000))
  }
  if (mode === "429") throw new ApiError(429, "Too many requests")
  if (mode === "500") throw new ApiError(500, "Server error")
}
