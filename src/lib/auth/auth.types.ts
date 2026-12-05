/** What login and register give back: the customer's token and when it stops working. */
export type AuthSession = {
  /** Sent as the `Authorization` header on calls that need a logged-in customer. */
  accessToken: string
  /** When the token expires, as an ISO date, e.g. "2027-01-16T09:17:29Z". */
  expiresAt: string
}

/** The logged-in customer (GET /customer). */
export type Customer = {
  /** Shopify customer id, e.g. "gid://shopify/Customer/123". Keys the saved cart per customer. */
  id: string
  firstName: string
  lastName: string
  email: string
  /** Full name as Shopify shows it, e.g. "John Doe". */
  displayName: string
}

/** What Register sends. The promotions tick box is not part of it: the API has no field for it. */
export type NewCustomer = {
  email: string
  password: string
  firstName: string
  lastName: string
}
