/* Auth calls, run in the browser (no cache). Errors are `ApiError`s, e.g. code 5 wrong login. */
import type { AuthSession, Customer, NewCustomer } from "@/lib/auth/auth.types"

import { apiFetch } from "../client"
import type { ApiAuthSession, ApiCustomer } from "./auth.response"

export async function login(email: string, password: string): Promise<AuthSession> {
  const session = await apiFetch<ApiAuthSession>("/login", {
    method: "POST",
    body: { email, password },
  })
  return toAuthSession(session)
}

/** POST /register answers with a token, so the new customer is logged in at once. */
export async function register(customer: NewCustomer): Promise<AuthSession> {
  const session = await apiFetch<ApiAuthSession>("/register", {
    method: "POST",
    body: {
      email: customer.email,
      password: customer.password,
      first_name: customer.firstName,
      last_name: customer.lastName,
    },
  })
  return toAuthSession(session)
}

/** API quirk: an unknown token gives `data: null` (→ null), only a missing token gives 401. */
export async function getCustomer(accessToken: string): Promise<Customer | null> {
  const customer = await apiFetch<ApiCustomer | null>("/customer", { accessToken })
  if (!customer) return null
  return {
    id: customer.id,
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.email,
    displayName: customer.displayName,
  }
}

function toAuthSession(session: ApiAuthSession): AuthSession {
  return { accessToken: session.accessToken, expiresAt: session.expiresAt }
}
