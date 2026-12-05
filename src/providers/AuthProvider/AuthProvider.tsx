"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import {
  getCustomer,
  login as loginRequest,
  register as registerRequest,
} from "@/lib/api/auth/auth"
import { ApiError } from "@/lib/api/client"
import type { AuthSession, Customer, NewCustomer } from "@/lib/auth/auth.types"

import {
  deleteTokenCookie,
  getRedirectTarget,
  readTokenCookie,
  writeTokenCookie,
} from "./AuthProvider.utils"

type AuthContextValue = {
  /** The logged-in customer, or null when nobody is logged in. */
  customer: Customer | null
  isLoggedIn: boolean
  /** True until the saved token (if any) has been checked on page load. */
  isLoading: boolean
  /** The logged-in customer's token, for calls that need it (checkout, Phase 5). */
  accessToken: string | null
  /** Logs in. Throws the API error (e.g. wrong password) for the form to show. */
  login: (email: string, password: string) => Promise<void>
  /** Creates an account and logs in with it. Throws the API error for the form to show. */
  register: (customer: NewCustomer) => Promise<void>
  /** Forgets the token and the customer. The cart is kept. */
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

/**
 * Knows who is logged in, for the whole site. Wraps the page in the root layout, so the navbar
 * and the Login/Register forms share it through `useAuth()`.
 *
 * - The token lives in a cookie ("accessToken") that expires when the API says.
 * - Page load: a saved token is checked with GET /customer. If the API no longer accepts it,
 *   the cookie is removed and the visitor counts as logged out.
 * - Login / register: get a token, save it, then load the customer's name.
 * - Logout: remove the cookie and the customer. The cart (its own `cartId`) stays.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Page load: bring back the logged-in customer from the saved token, if there is one.
  useEffect(() => {
    const savedToken = readTokenCookie()
    if (!savedToken) {
      // This effect syncs with the cookie, which only exists in the browser. Ending the loading
      // state straight away when there is no token is on purpose.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false)
      return
    }

    getCustomer(savedToken)
      .then((savedCustomer) => {
        if (savedCustomer) {
          setAccessToken(savedToken)
          setCustomer(savedCustomer)
        } else {
          // The API no longer knows this token (expired or logged out elsewhere).
          deleteTokenCookie()
        }
      })
      .catch((error: unknown) => {
        // 401 = not accepted: drop it. Other errors (no network, 429, 500): keep the cookie so
        // the next visit can try again, but show the visitor as logged out for now.
        if (error instanceof ApiError && error.status === 401) deleteTokenCookie()
      })
      .finally(() => setIsLoading(false))
  }, [])

  /**
   * Saves a new token, then loads the customer it belongs to. The login only counts once the
   * customer is loaded: if that fails (429, 500, no network) or the API does not know the token,
   * the cookie is removed again, so the visitor is not half logged in (also not after a reload),
   * and the error goes to the form as it is, so the form shows the right message for it.
   */
  async function startSession(session: AuthSession) {
    writeTokenCookie(session.accessToken, session.expiresAt)

    let newCustomer: Customer | null
    try {
      newCustomer = await getCustomer(session.accessToken)
    } catch (error) {
      deleteTokenCookie()
      throw error
    }
    if (!newCustomer) {
      // Should not happen with a token the API just gave; treat it as a failed login.
      deleteTokenCookie()
      throw new Error("The new token was not accepted")
    }

    setAccessToken(session.accessToken)
    setCustomer(newCustomer)
  }

  const value: AuthContextValue = {
    customer,
    isLoggedIn: customer !== null,
    isLoading,
    accessToken,
    login: async (email, password) => startSession(await loginRequest(email, password)),
    register: async (newCustomer) => startSession(await registerRequest(newCustomer)),
    logout: () => {
      deleteTokenCookie()
      setAccessToken(null)
      setCustomer(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Who is logged in. Only works inside <AuthProvider> (the root layout). */
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>")
  return auth
}

/**
 * For Login and Register: as soon as the visitor is logged in, leave the page for the
 * `?redirect=` target (or Home). Covers both cases with one rule:
 * - they just logged in or registered on this page, and
 * - they open /login or /register while already logged in.
 */
export function useLeaveWhenLoggedIn() {
  const { isLoggedIn } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoggedIn) router.replace(getRedirectTarget(window.location.search))
  }, [isLoggedIn, router])
}
