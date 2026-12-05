import { ApiError } from "./client"

/** "inline": the visitor can fix it in the form; "popup": they can't (server, 429, network). */
export type ApiErrorDisplay = "inline" | "popup"

export type ApiErrorDetails = {
  message: string
  /** By the API's field name, e.g. "first_name". */
  fieldErrors: Record<string, string>
  display: ApiErrorDisplay
}

/** Code 0 / 500, no network and anything unknown. */
export const SOMETHING_WRONG = "Something went wrong. Please try again."
/** Code 2 / 429: over the API's rate limit. */
export const TOO_MANY_REQUESTS = "Too many requests. Please try again in a moment."
/** Code 4. */
export const EMAIL_TAKEN = "E-mail already taken"
/** Code 5. */
export const WRONG_LOGIN = "Invalid E-mail or Password"
/** Code 6 / 401: the token is missing or no longer accepted. */
export const LOGGED_OUT = "Your session has expired. Please log in again."

/**
 * The one source of error texts: API error code (or HTTP status) → what the visitor sees.
 *
 * @example getApiErrorDetails(new ApiError(400, "E-mail already taken", 4))
 * // { message: "E-mail already taken", fieldErrors: { email: "..." }, display: "inline" }
 * @example getApiErrorDetails(new ApiError(429, "Whoa, slow down!", 2))
 * // { message: TOO_MANY_REQUESTS, fieldErrors: {}, display: "popup" }
 */
export function getApiErrorDetails(error: unknown): ApiErrorDetails {
  // No network, the API is down, or a bug.
  if (!(error instanceof ApiError)) return popup(SOMETHING_WRONG)

  const { code, status } = error
  if (code === 2 || status === 429) return popup(TOO_MANY_REQUESTS)
  // Invalid input (also a 400 without a code).
  if (code === 3 || (code === undefined && status === 400)) {
    return { message: error.message, fieldErrors: error.fieldErrors, display: "inline" }
  }
  if (code === 4) {
    return { message: EMAIL_TAKEN, fieldErrors: { email: EMAIL_TAKEN }, display: "inline" }
  }
  if (code === 5) return { message: WRONG_LOGIN, fieldErrors: {}, display: "inline" }
  if (code === 6 || status === 401) return popup(LOGGED_OUT)
  // Code 0 / 500 and anything else.
  return popup(SOMETHING_WRONG)
}

function popup(message: string): ApiErrorDetails {
  return { message, fieldErrors: {}, display: "popup" }
}
