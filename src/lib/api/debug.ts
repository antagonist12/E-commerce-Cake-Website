// Debug: check skeletons and error popups by hand (`npm run dev` + DEBUG_API only).
import { connection } from "next/server"

import { ApiError } from "./client"

/**
 * DEBUG_API in `.env.local`: "slow" (3 s wait), "429" or "500". Does nothing outside
 * `npm run dev`. Called outside the cached functions, so nothing here is cached.
 */
export async function debugApi() {
  if (process.env.NODE_ENV !== "development") return

  const mode = process.env.DEBUG_API
  if (mode === "slow") {
    // connection(): render per request, so the skeleton streams first (a prebuilt page wouldn't).
    await connection()
    await new Promise((resolve) => setTimeout(resolve, 3000))
  }
  if (mode === "429") throw new ApiError(429, "Too many requests")
  if (mode === "500") throw new ApiError(500, "Server error")
}
