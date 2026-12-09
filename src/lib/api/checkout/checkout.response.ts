/* Raw response shape of the Natron checkout API, exactly as it sends it. Only `lib/api/` uses it. */

/** `data` of POST /checkout, e.g. { message: "Checkout has successfully!" }. */
export type ApiCheckoutData = {
  message: string
}
