import type { CartLine } from "@/lib/cart/cart.types"

/** Key in localStorage that keeps the visitor's cart id between visits. */
export const CART_ID_STORAGE_KEY = "cartId"

/** Price of one line: unit price times quantity. */
export function getLineTotal(line: CartLine) {
  return line.price * line.quantity
}

/**
 * The saved cart id, or null when there is none. localStorage can throw (blocked storage,
 * private mode in some browsers); then the visitor simply starts without a saved cart.
 */
export function readSavedCartId() {
  try {
    return window.localStorage.getItem(CART_ID_STORAGE_KEY)
  } catch {
    return null
  }
}

/** Saves the cart id (the whole id, including its "?key=..." part), or forgets it with null. */
export function saveCartId(cartId: string | null) {
  try {
    if (cartId) window.localStorage.setItem(CART_ID_STORAGE_KEY, cartId)
    else window.localStorage.removeItem(CART_ID_STORAGE_KEY)
  } catch {
    // Storage is blocked: the cart still works for this visit, it just is not remembered.
  }
}
