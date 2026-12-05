/*
 * Login, register and "who is logged in" calls to the Natron API. They run in the browser (from
 * `AuthProvider`). Nothing is cached: the answers belong to one visitor.
 *
 * Errors come as `ApiError` from `apiFetch`, with the API's code and field messages, e.g. code 5
 * "Invalid E-mail or Password" or code 4 "E-mail already taken". The forms turn them into text
 * with `getApiErrorDetails` (`lib/api/errors.ts`).
 */
import type { AuthSession, Customer, NewCustomer } from "@/lib/auth/auth.types"

import { apiFetch } from "../client"
import type { ApiAuthSession, ApiCustomer } from "./auth.response"

/** Logs in (POST /login) and returns the customer's token. */
export async function login(email: string, password: string): Promise<AuthSession> {
  const session = await apiFetch<ApiAuthSession>("/login", {
    method: "POST",
    body: { email, password },
  })
  return toAuthSession(session)
}

/**
 * Creates an account (POST /register). The API answers with a token right away, so the new
 * customer is logged in without a separate login call. The API calls the names `first_name` and
 * `last_name`.
 */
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

/**
 * The logged-in customer (GET /customer, token in `Authorization`). Also tells whether the token
 * still works: returns null when the API does not know the token (it answers `data: null`). A
 * missing token gets a 401 `ApiError` instead.
 */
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
