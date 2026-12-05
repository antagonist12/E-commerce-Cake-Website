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

/*
 * Cart per customer (this browser only: the API has no "get the cart of a customer").
 * - "cartId": the active cart, the one the panel shows.
 * - "cartOwner": the customer id the active cart belongs to; missing for a guest cart.
 * - "cartId:<customerId>": a customer's cart, put aside at logout until they log in again.
 */

/** Key in localStorage for the customer id the active cart belongs to. */
const CART_OWNER_STORAGE_KEY = "cartOwner"

/** Key in localStorage for a customer's cart that is put aside while they are logged out. */
function customerCartKey(customerId: string) {
  return `${CART_ID_STORAGE_KEY}:${customerId}`
}

/** One localStorage read that never throws (blocked storage counts as "nothing saved"). */
function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

/** One localStorage write (or remove, with null) that never throws. */
function writeStorage(key: string, value: string | null) {
  try {
    if (value) window.localStorage.setItem(key, value)
    else window.localStorage.removeItem(key)
  } catch {
    // Storage is blocked: the cart still works for this visit, it just is not remembered.
  }
}

/** The customer id the active cart belongs to, or null for a guest cart. */
export function readCartOwner() {
  return readStorage(CART_OWNER_STORAGE_KEY)
}

/** Saves who the active cart belongs to (null = guest). */
export function saveCartOwner(customerId: string | null) {
  writeStorage(CART_OWNER_STORAGE_KEY, customerId)
}

/** The cart put aside for this customer at logout, or null. */
export function readCustomerCartId(customerId: string) {
  return readStorage(customerCartKey(customerId))
}

/** Puts a customer's cart aside (or forgets it, with null). */
export function saveCustomerCartId(customerId: string, cartId: string | null) {
  writeStorage(customerCartKey(customerId), cartId)
}
