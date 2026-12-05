/*
 * Raw response shapes of the Natron cart API, exactly as it sends them (Shopify style: `nodes`,
 * prices as text in full rupiah). Only `lib/api/` uses these. The rest of the app uses the types
 * in `lib/cart/cart.types.ts`, which the mapper in `lib/api/cart/cart.ts` builds.
 */

/**
 * Price as the API sends it: full rupiah, e.g. { amount: "850000.0", currencyCode: "IDR" }. Line
 * prices are text; the docs show the subtotal as a number (150000.0) while the live API sends
 * text, so both are accepted.
 */
type ApiMoney = { amount: string | number; currencyCode: string }

/** One line of a cart. */
export type ApiCartLine = {
  /** e.g. "gid://shopify/CartLine/1496f2a4-...?cart=hWNJ..." */
  id: string
  quantity: number
  /**
   * The notes. Keys are "Cake Wording" and "Greetings". A note left empty may come back with
   * value "" or be left out.
   */
  attributes: { key: string; value: string }[]
  /** The product variant (size) in this line. */
  merchandise: {
    id: string
    /** The size as a bare number, e.g. "24" (= 24 cm), or "Default Title" for no sizes. */
    title: string
    availableForSale: boolean
    price: ApiMoney
    product: { title: string }
    /** null when the variant has no photo. */
    image: { id: string; url: string; width: number; height: number } | null
  }
}

/**
 * A cart. Returned by POST /createCart, /cart-line-add, /remove-cart-item and
 * /update-cart-buyer-identity as `data`, by
 * /get-cart as `data.cart`, and by /update-cart-line as `data.cartLinesUpdate.cart`.
 */
export type ApiCart = {
  /** Cart id with its key, e.g. "gid://shopify/Cart/hWNJ...?key=e162...". Keep it whole. */
  id: string
  /**
   * Who the cart belongs to (docs: { customer: { email, firstName, lastName } }; no customer id).
   * `customer` is null for a guest cart; set when the cart was created with a login token or
   * linked with /update-cart-buyer-identity. Optional in case a response leaves it out.
   */
  buyerIdentity?: {
    customer: { email: string; firstName: string | null; lastName: string | null } | null
  }
  lines: { nodes: ApiCartLine[] }
  cost: { subtotalAmount: ApiMoney }
}

/**
 * `data` of POST /get-cart. `cart` is null when no cart has that id (e.g. it expired). The docs
 * also show `errors: null` next to `data` at the top level; it is ignored.
 */
export type ApiGetCartData = { cart: ApiCart | null }

/** `data` of POST /update-cart-line. The top-level `errors: null` in the docs is ignored. */
export type ApiUpdateCartLineData = { cartLinesUpdate: { cart: ApiCart } }
