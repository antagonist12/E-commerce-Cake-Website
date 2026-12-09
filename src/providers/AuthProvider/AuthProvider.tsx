"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { toast } from "sonner"

import { setSplashReplay } from "@/components/SplashScreen/splashReplay"

import {
  getCustomer,
  login as loginRequest,
  register as registerRequest,
} from "@/lib/api/auth/auth"
import { ApiError } from "@/lib/api/client"
import type { AuthSession, Customer, NewCustomer } from "@/lib/auth/auth.types"
import { LOGGED_IN, REGISTERED } from "@/lib/messages"

import {
  deleteTokenCookie,
  getRedirectTarget,
  readTokenCookie,
  writeTokenCookie,
} from "./AuthProvider.utils"

type AuthContextValue = {
  customer: Customer | null
  isLoggedIn: boolean
  /** Until the saved token (if any) has been checked. */
  isLoading: boolean
  accessToken: string | null
  /** login/register throw the API error for the form to show. */
  login: (email: string, password: string) => Promise<void>
  register: (customer: NewCustomer) => Promise<void>
  /** The cart is kept. */
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

/** Who is logged in. The token is a cookie, checked with GET /customer on page load. */
export function AuthProvider({ children }: AuthProviderProps) {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedToken = readTokenCookie()
    if (!savedToken) {
      // Syncs with the browser-only cookie, so setting state here is on purpose.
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
          // API quirk: an unknown token gives `data: null`, not an error.
          deleteTokenCookie()
        }
      })
      .catch((error: unknown) => {
        // Only a 401 drops the cookie; other errors keep it for the next visit.
        if (error instanceof ApiError && error.status === 401) deleteTokenCookie()
      })
      .finally(() => setIsLoading(false))
  }, [])

  /** Counts only once the customer is loaded; otherwise the cookie goes again. */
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
    // The toast is here, not in `startSession`, so only a real login or sign-up shows it (the
    // toaster is in the layout, so it stays over the move to Home).
    login: async (email, password) => {
      await startSession(await loginRequest(email, password))
      toast(LOGGED_IN)
    },
    register: async (newCustomer) => {
      await startSession(await registerRequest(newCustomer))
      toast(REGISTERED)
    },
    logout: () => {
      deleteTokenCookie()
      setAccessToken(null)
      setCustomer(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>")
  return auth
}

/** Login/Register: once logged in (just now or before), go to `?redirect=` or Home. */
export function useLeaveWhenLoggedIn() {
  const { isLoggedIn } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoggedIn) return
    // Leaving Login or Register logged in: no opening screen (see the Navbar).
    setSplashReplay(false)
    router.replace(getRedirectTarget(window.location.search))
  }, [isLoggedIn, router])
}
