/*
 * Checkout call to the Natron API. Runs in the browser (from `CheckoutProvider`), with the
 * logged-in customer's token.
 */
import { apiFetch } from "../client"
import type { ApiCheckoutData } from "./checkout.response"

/** What POST /checkout needs. The two delivery texts are built by `lib/delivery/delivery.utils`. */
export type CheckoutRequest = {
  /** The whole cart id, including its "?key=..." part. */
  cartId: string
  /** Digits only are sent; any other character is dropped here. */
  phone: string
  /** The day, as "YYYY-MM-DD", e.g. "2026-12-08". */
  deliveryDate: string
  /** Day and time slot for people to read, e.g. "8 Dec 2026, 11AM - 2PM". */
  deliveryTime: string
}

/**
 * Places the order (POST /checkout): the API saves the delivery details on the cart. The cart
 * must already be linked to the customer (`updateCartBuyerIdentity`).
 *
 * Returns the API's message for the toast, e.g. "Checkout has successfully!". Errors are thrown
 * as `ApiError`: code 3 with field errors (phone, deliveryDate, deliveryTime, cartId), or 401 /
 * code 6 when the token is missing or not accepted (checked on the live API, 5 Dec 2026).
 */
export async function checkout(
  request: CheckoutRequest,
  accessToken: string
): Promise<{ message: string }> {
  const data = await apiFetch<ApiCheckoutData>("/checkout", {
    method: "POST",
    // Digits only: the dashes the field shows (0812-3456-7890) are not part of the number.
    body: { ...request, phone: request.phone.replace(/\D/g, "") },
    accessToken,
  })
  return { message: data.message }
}
