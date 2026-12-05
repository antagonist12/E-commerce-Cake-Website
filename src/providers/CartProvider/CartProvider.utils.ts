import type { CartLine } from "@/lib/cart/cart.types"

export const CART_ID_STORAGE_KEY = "cartId"

export function getLineTotal(line: CartLine) {
  return line.price * line.quantity
}

/** localStorage can throw (blocked storage): then there is just no saved cart. */
export function readSavedCartId() {
  try {
    return window.localStorage.getItem(CART_ID_STORAGE_KEY)
  } catch {
    return null
  }
}

/** The whole id, including "?key=...". null forgets it. */
export function saveCartId(cartId: string | null) {
  try {
    if (cartId) window.localStorage.setItem(CART_ID_STORAGE_KEY, cartId)
    else window.localStorage.removeItem(CART_ID_STORAGE_KEY)
  } catch {
    // Blocked storage: the cart works for this visit, it just is not remembered.
  }
}

/*
 * Cart per customer, in this browser only (the API can't look up a customer's cart):
 * "cartId" = active cart, "cartOwner" = its customer id, "cartId:<customerId>" = put aside at
 * logout.
 */

const CART_OWNER_STORAGE_KEY = "cartOwner"

function customerCartKey(customerId: string) {
  return `${CART_ID_STORAGE_KEY}:${customerId}`
}

/** Never throws: blocked storage counts as "nothing saved". */
function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Never throws; null removes. */
function writeStorage(key: string, value: string | null) {
  try {
    if (value) window.localStorage.setItem(key, value)
    else window.localStorage.removeItem(key)
  } catch {
    // Blocked storage: the cart works for this visit, it just is not remembered.
  }
}

export function readCartOwner() {
  return readStorage(CART_OWNER_STORAGE_KEY)
}

export function saveCartOwner(customerId: string | null) {
  writeStorage(CART_OWNER_STORAGE_KEY, customerId)
}

export function readCustomerCartId(customerId: string) {
  return readStorage(customerCartKey(customerId))
}

export function saveCustomerCartId(customerId: string, cartId: string | null) {
  writeStorage(customerCartKey(customerId), cartId)
}
