import { apiFetch } from "../client"
import type { ApiCheckoutData } from "./checkout.response"

/** The delivery texts come from `lib/delivery/delivery.utils`. */
export type CheckoutRequest = {
  /** Including "?key=...". */
  cartId: string
  phone: string
  /** "YYYY-MM-DD". */
  deliveryDate: string
  /** Free text, e.g. "8 Dec 2026, 11AM - 2PM". */
  deliveryTime: string
}

/**
 * POST /checkout; the cart must be linked to the customer first. Returns the API's message.
 * Errors: code 3 with field errors, or 401 / code 6 for a bad token.
 */
export async function checkout(
  request: CheckoutRequest,
  accessToken: string
): Promise<{ message: string }> {
  const data = await apiFetch<ApiCheckoutData>("/checkout", {
    method: "POST",
    // The field's dashes are not part of the number.
    body: { ...request, phone: request.phone.replace(/\D/g, "") },
    accessToken,
  })
  return { message: data.message }
}
