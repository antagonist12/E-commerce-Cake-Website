/* Cart calls, run in the browser (one visitor's cart, so no cache). Each returns the whole cart. */
import type { Cart, CartBuyer, CartLine, CartLineChanges, NewCartLine } from "@/lib/cart/cart.types"

import { apiFetch } from "../client"
import {
  FALLBACK_IMAGE_URL,
  NO_SIZE_TITLE,
  toCurrencyCode,
  toSizeTitle,
  toThousands,
} from "../mappers"
import type { ApiCart, ApiCartLine, ApiGetCartData, ApiUpdateCartLineData } from "./cart.response"

/** The API's attribute keys for the two notes. */
const CAKE_WORDING_KEY = "Cake Wording"
const GREETING_CARD_KEY = "Greetings"

/**
 * POST /createCart with the first line. With `accessToken` the cart is linked to the customer.
 * API quirk: a bad token gives 201 `data: null` (no cart, no 401), so null is returned.
 */
export async function createCart(line: NewCartLine, accessToken?: string): Promise<Cart | null> {
  const cart = await apiFetch<ApiCart | null>("/createCart", {
    method: "POST",
    body: toLineBody(line),
    accessToken,
  })
  return cart ? toCart(cart) : null
}

/**
 * POST /cart-line-add. API quirk: an expired or unknown cart gives no error but a NEW cart with
 * only this line, so keep the returned `id`.
 */
export async function addCartLine(cartId: string, line: NewCartLine): Promise<Cart> {
  const cart = await apiFetch<ApiCart>("/cart-line-add", {
    method: "POST",
    body: { cartId, ...toLineBody(line) },
  })
  return toCart(cart)
}

/** POST /get-cart. Null when the API no longer has the cart (it answers `cart: null`). */
export async function getCart(cartId: string): Promise<Cart | null> {
  const data = await apiFetch<ApiGetCartData>("/get-cart", { method: "POST", body: { cartId } })
  return data.cart ? toCart(data.cart) : null
}

/** POST /update-cart-line: quantity and both notes; a missing note is sent as "" to remove it. */
export async function updateCartLine(
  cartId: string,
  lineId: string,
  changes: CartLineChanges
): Promise<Cart> {
  const data = await apiFetch<ApiUpdateCartLineData>("/update-cart-line", {
    method: "POST",
    body: {
      cartId,
      lineId,
      quantity: changes.quantity,
      cakeWording: changes.cakeWording ?? "",
      greetingWording: changes.greetingCard ?? "",
    },
  })
  return toCart(data.cartLinesUpdate.cart)
}

/** POST /remove-cart-item (the field is `lineIds`, but takes one id). */
export async function removeCartLine(cartId: string, lineId: string): Promise<Cart> {
  const cart = await apiFetch<ApiCart>("/remove-cart-item", {
    method: "POST",
    body: { cartId, lineIds: lineId },
  })
  return toCart(cart)
}

/**
 * POST /update-cart-buyer-identity: links the cart to the customer, needed before checkout.
 * API quirk: a bad token gives 200 with the cart unchanged (`buyer` null): check `buyer`.
 */
export async function updateCartBuyerIdentity(cartId: string, accessToken: string): Promise<Cart> {
  const cart = await apiFetch<ApiCart>("/update-cart-buyer-identity", {
    method: "POST",
    body: { cartId },
    accessToken,
  })
  return toCart(cart)
}

/** The API calls the greeting card note `greetingWording`; "" means no note. */
function toLineBody(line: NewCartLine) {
  return {
    variantId: line.variantId,
    cakeWording: line.cakeWording ?? "",
    greetingWording: line.greetingCard ?? "",
    quantity: line.quantity,
  }
}

/** API cart → `Cart`. The subtotal is the API's own total ("1700000.0" → 1700). */
function toCart(cart: ApiCart): Cart {
  return {
    id: cart.id,
    lines: cart.lines.nodes.map(toCartLine),
    subtotal: toThousands(cart.cost.subtotalAmount.amount),
    currencyCode: toCurrencyCode(cart.cost.subtotalAmount),
    buyer: toCartBuyer(cart),
  }
}

/** Size "24" → "24 cm", "Default Title" → none; notes come from the line attributes. */
function toCartLine(line: ApiCartLine): CartLine {
  const { merchandise } = line
  const productName = merchandise.product.title

  return {
    id: line.id,
    productName,
    variantId: merchandise.id,
    variantTitle: merchandise.title === NO_SIZE_TITLE ? undefined : toSizeTitle(merchandise.title),
    price: toThousands(merchandise.price.amount),
    currencyCode: toCurrencyCode(merchandise.price),
    quantity: line.quantity,
    availableForSale: merchandise.availableForSale,
    image: merchandise.image
      ? {
          id: merchandise.image.id,
          url: merchandise.image.url,
          altText: productName,
          width: merchandise.image.width,
          height: merchandise.image.height,
        }
      : { url: FALLBACK_IMAGE_URL, altText: productName },
    cakeWording: getAttribute(line, CAKE_WORDING_KEY),
    greetingCard: getAttribute(line, GREETING_CARD_KEY),
  }
}

/** Null for a guest cart. */
function toCartBuyer(cart: ApiCart): CartBuyer | null {
  const customer = cart.buyerIdentity?.customer
  if (!customer) return null
  return {
    email: customer.email,
    firstName: customer.firstName ?? undefined,
    lastName: customer.lastName ?? undefined,
  }
}

function getAttribute(line: ApiCartLine, key: string) {
  return line.attributes.find((attribute) => attribute.key === key)?.value || undefined
}
