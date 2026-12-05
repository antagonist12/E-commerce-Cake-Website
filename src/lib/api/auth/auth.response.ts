/*
 * Raw response shapes of the Natron auth API, exactly as it sends them. Only `lib/api/` uses
 * these. The rest of the app uses the types in `lib/auth/auth.types.ts`.
 */

/** `data` of POST /login and POST /register. */
export type ApiAuthSession = {
  /** e.g. a 32-character token. */
  accessToken: string
  /** ISO date, e.g. "2027-01-16T09:17:29Z" (about six weeks after login). */
  expiresAt: string
}

/**
 * `data` of GET /customer. The API answers `data: null` (not an error) when the token is unknown
 * or expired, and 401 when no token is sent.
 */
export type ApiCustomer = {
  id: string
  firstName: string
  lastName: string
  email: string
  displayName: string
}
