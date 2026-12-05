/* What happens to the cart on login, logout and page load (no React; run by CartProvider). */
import { getCart, updateCartBuyerIdentity } from "@/lib/api/cart/cart"
import { ApiError } from "@/lib/api/client"
import type { Cart } from "@/lib/cart/cart.types"

import {
  readCartOwner,
  readCustomerCartId,
  readSavedCartId,
  saveCartId,
  saveCartOwner,
  saveCustomerCartId,
} from "./CartProvider.utils"

export const LINK_FAILED_MESSAGE =
  "We couldn't link your cart to your account. It will be linked at checkout."

type CartCustomer = { id: string; email: string }

/** The cart to show, plus an optional toast. */
export type CartSyncResult = {
  cart: Cart | null
  notice?: string
}

/**
 * Makes the active cart match who is logged in: put aside, load, restore or link (steps below;
 * ARCHITECTURE.md "Cart"). get-cart errors are thrown for CartProvider's popup.
 */
export async function syncCartWithCustomer(
  customer: CartCustomer | null,
  accessToken: string | null
): Promise<CartSyncResult> {
  let owner = readCartOwner()
  let activeId = readSavedCartId()

  // 1. Someone else's cart is put aside, so the next person never sees it.
  if (owner && owner !== customer?.id) {
    if (activeId) saveCustomerCartId(owner, activeId)
    saveCartId(null)
    saveCartOwner(null)
    owner = null
    activeId = null
  }

  // 2. Guest, or the same customer (e.g. a reload): load the active cart.
  if (!customer || owner === customer.id) {
    const cart = activeId ? await loadCart(activeId) : null
    if (!cart) saveCartId(null)
    return { cart }
  }

  // 3. Just logged in. The cart held at login wins: guest items are linked and the saved cart
  // is dropped (never merged, so nothing unseen gets ordered). No guest items: restore it.
  const guestCart = activeId ? await loadCart(activeId) : null
  const hasGuestItems = guestCart !== null && guestCart.lines.length > 0

  let result: CartSyncResult
  if (hasGuestItems) {
    result = await linkGuestCart(guestCart, customer, accessToken)
  } else {
    const savedId = readCustomerCartId(customer.id)
    result = { cart: savedId ? await loadCart(savedId) : null }
  }

  saveCartId(result.cart?.id ?? null)
  saveCartOwner(customer.id)
  saveCustomerCartId(customer.id, null)
  return result
}

/** Null when the API no longer has the cart (`cart: null`) or the id is not valid (400). */
async function loadCart(cartId: string) {
  try {
    return await getCart(cartId)
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) return null
    throw error
  }
}

/** A failure only gives a toast: checkout links the cart later. */
async function linkGuestCart(
  guestCart: Cart,
  customer: CartCustomer,
  accessToken: string | null
): Promise<CartSyncResult> {
  if (isCartOf(guestCart, customer.email)) return { cart: guestCart }
  if (!accessToken) return { cart: guestCart, notice: LINK_FAILED_MESSAGE }

  try {
    const linked = await updateCartBuyerIdentity(guestCart.id, accessToken)
    // A bad token still gets 200 with the cart unchanged, so check the buyer.
    if (isCartOf(linked, customer.email)) return { cart: linked }
    return { cart: linked, notice: LINK_FAILED_MESSAGE }
  } catch {
    return { cart: guestCart, notice: LINK_FAILED_MESSAGE }
  }
}

/** By e-mail: the cart's buyer has no customer id. */
export function isCartOf(cart: Pick<Cart, "buyer">, email: string) {
  return cart.buyer !== null && cart.buyer.email.toLowerCase() === email.toLowerCase()
}
