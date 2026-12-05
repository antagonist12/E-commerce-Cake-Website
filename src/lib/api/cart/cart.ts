/*
 * Cart calls to the Natron API. They run in the browser (from `CartProvider`), not on the server:
 * the cart belongs to one visitor, so nothing here is cached.
 *
 * Every function returns the whole cart as the API sends it back, mapped to the app's `Cart`,
 * so the page always shows exactly what the API has.
 */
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

/** Attribute keys the API uses for the two notes. */
const CAKE_WORDING_KEY = "Cake Wording"
const GREETING_CARD_KEY = "Greetings"

/**
 * Creates a new cart with its first line (POST /createCart). Used for the very first Add to Cart,
 * when the visitor has no cart yet. The returned `id` is what the next calls need.
 *
 * `accessToken` (optional, logged-in visitors): sent as `Authorization`, so the API links the new
 * cart to the customer (`buyerIdentity` is not null). Leave it out for a guest cart.
 *
 * Returns null when the API made no cart. Checked on the live API (5 Dec 2026): a token it does
 * not accept gives 201 `{ success: true, data: null }`, not a 401. The caller then tries again
 * without the token (`CartProvider`).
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
 * Adds a line to an existing cart (POST /cart-line-add).
 *
 * If the API no longer has this cart (it expired, or the key is wrong), it does not send an
 * error: it quietly makes a new cart with only this line and returns that, with a new id
 * (checked against the live API on 5 Dec 2026). So the returned `id` may differ from `cartId`;
 * the caller must keep the returned one.
 */
export async function addCartLine(cartId: string, line: NewCartLine): Promise<Cart> {
  const cart = await apiFetch<ApiCart>("/cart-line-add", {
    method: "POST",
    body: { cartId, ...toLineBody(line) },
  })
  return toCart(cart)
}

/**
 * Gets a saved cart (POST /get-cart). Returns null when the API has no cart with this id any more
 * (it answers `cart: null`), so the caller can forget the id and start with an empty cart.
 */
export async function getCart(cartId: string): Promise<Cart | null> {
  const data = await apiFetch<ApiGetCartData>("/get-cart", { method: "POST", body: { cartId } })
  return data.cart ? toCart(data.cart) : null
}

/**
 * Saves an edit to one line: quantity and both notes (POST /update-cart-line). A note that is
 * undefined is sent as "" so the API removes it.
 */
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

/** Removes one line from the cart (POST /remove-cart-item; the API calls the field `lineIds`). */
export async function removeCartLine(cartId: string, lineId: string): Promise<Cart> {
  const cart = await apiFetch<ApiCart>("/remove-cart-item", {
    method: "POST",
    body: { cartId, lineIds: lineId },
  })
  return toCart(cart)
}

/**
 * Links the cart to the logged-in customer (POST /update-cart-buyer-identity), so checkout knows
 * who is buying. Needs the customer's access token from login.
 *
 * Called after login (`CartProvider.account.ts`) and by checkout when the cart does not name the
 * customer yet. A token the API does not accept is NOT an error here: the API answers 200 with
 * the cart unchanged (`buyer` stays null; checked live, 5 Dec 2026), so callers check `buyer`.
 */
export async function updateCartBuyerIdentity(cartId: string, accessToken: string): Promise<Cart> {
  const cart = await apiFetch<ApiCart>("/update-cart-buyer-identity", {
    method: "POST",
    body: { cartId },
    accessToken,
  })
  return toCart(cart)
}

/**
 * The request body for a new line. The app calls the greeting card note `greetingCard`; the API
 * calls it `greetingWording`. An empty note is sent as "" (the API treats it as "no note").
 */
function toLineBody(line: NewCartLine) {
  return {
    variantId: line.variantId,
    cakeWording: line.cakeWording ?? "",
    greetingWording: line.greetingCard ?? "",
    quantity: line.quantity,
  }
}

/**
 * Mapper: the only place that turns an API cart into the app's shape.
 * - buyer: `buyerIdentity.customer` (email and names) or null for a guest cart
 * - subtotal: `cost.subtotalAmount` "1700000.0" → 1700 (the API's own total, not added up here),
 *   with its `currencyCode` ("IDR" when missing)
 */
function toCart(cart: ApiCart): Cart {
  return {
    id: cart.id,
    lines: cart.lines.nodes.map(toCartLine),
    subtotal: toThousands(cart.cost.subtotalAmount.amount),
    currencyCode: toCurrencyCode(cart.cost.subtotalAmount),
    buyer: toCartBuyer(cart),
  }
}

/**
 * - price of one item: "850000.0" → 850
 * - size: "24" → "24 cm"; "Default Title" (no sizes) → no size shown
 * - notes: attributes "Cake Wording" / "Greetings" → `cakeWording` / `greetingCard`; an empty
 *   value counts as no note
 * - photo: the placeholder when there is none; alt text is the product name
 */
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

/** `buyerIdentity.customer` → `buyer`; null for a guest cart or when the API leaves it out. */
function toCartBuyer(cart: ApiCart): CartBuyer | null {
  const customer = cart.buyerIdentity?.customer
  if (!customer) return null
  return {
    email: customer.email,
    firstName: customer.firstName ?? undefined,
    lastName: customer.lastName ?? undefined,
  }
}

/** The value of one attribute, or undefined when it is missing or empty. */
function getAttribute(line: ApiCartLine, key: string) {
  return line.attributes.find((attribute) => attribute.key === key)?.value || undefined
}
