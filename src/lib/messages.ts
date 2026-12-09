/**
 * The texts the visitor reads that more than one place uses. Two groups: errors (something went
 * wrong; `lib/api/errors.ts` picks one by API error code) and messages (information, not an error).
 */

// Errors: something went wrong
/** Code 0 / 500, no network and anything unknown. */
export const SOMETHING_WRONG = "Something went wrong. Please try again."
/** Code 2 / 429: over the API's rate limit. */
export const TOO_MANY_REQUESTS = "Too many requests. Please try again in a moment."
/** Code 4. */
export const EMAIL_TAKEN = "E-mail already taken"
/** Code 5. */
export const WRONG_LOGIN = "Invalid E-mail or Password"
/** Code 6 / 401: the token is missing or no longer accepted. */
export const LOGGED_OUT = "Your session has expired. Please log in again."

// Messages: information, not an error
/** A guest pressed PROCEED TO CHECKOUT: the toast and the note on Login (`?redirect=`). */
export const LOGIN_TO_CHECKOUT = "Log in to complete your order. Your cart is saved."
/** Toast after a real login (not a saved login found on page load). */
export const LOGGED_IN = "You are logged in."
/** Toast after sign-up: the API logs the customer in too. */
export const REGISTERED = "Your account is ready. You are logged in."
/** Toast after the visitor logs out (an automatic logout shows none). */
export const LOGGED_OUT_BY_VISITOR = "You have been logged out."
/** Toast after Add to Cart, with the action button below. */
export const ITEM_ADDED = "Item added to cart"
export const VIEW_CART = "View cart"
/** The API docs' text, used when checkout succeeds and the API sends no message. */
export const CHECKOUT_SUCCESS = "Checkout has successfully!"
