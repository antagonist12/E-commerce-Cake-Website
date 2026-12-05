/* Raw cart API shapes (Shopify style), only for `lib/api/`; the app uses `lib/cart/`. */

/** Full rupiah, e.g. "850000.0". The docs show the subtotal as a number, the live API as text. */
type ApiMoney = { amount: string | number; currencyCode: string }

export type ApiCartLine = {
  id: string
  quantity: number
  /** Notes "Cake Wording" / "Greetings"; an empty note may be "" or left out. */
  attributes: { key: string; value: string }[]
  merchandise: {
    id: string
    /** "24" (= 24 cm), or "Default Title" for no sizes. */
    title: string
    availableForSale: boolean
    price: ApiMoney
    product: { title: string }
    image: { id: string; url: string; width: number; height: number } | null
  }
}

/** `data` of most cart calls; /get-cart and /update-cart-line wrap it (see below). */
export type ApiCart = {
  /** Includes "?key=...": keep it whole. */
  id: string
  /** `customer` (no id, only e-mail and names) is null for a guest cart. */
  buyerIdentity?: {
    customer: { email: string; firstName: string | null; lastName: string | null } | null
  }
  lines: { nodes: ApiCartLine[] }
  cost: { subtotalAmount: ApiMoney }
}

/** `cart` is null when the cart expired or never existed (no error). */
export type ApiGetCartData = { cart: ApiCart | null }

export type ApiUpdateCartLineData = { cartLinesUpdate: { cart: ApiCart } }
