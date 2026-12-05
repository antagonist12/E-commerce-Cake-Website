import { ApiError } from "./client"

/**
 * How a failed request is shown:
 * - "inline": red text in the form, because the visitor can fix it (a field, the e-mail, the
 *   password);
 * - "popup": `ApiErrorDialog` with CLOSE, because the visitor can't fix it (server error, too
 *   many requests, no network, not logged in).
 */
export type ApiErrorDisplay = "inline" | "popup"

/** What the page shows for a failed request. */
export type ApiErrorDetails = {
  /** The text to show: in the form ("inline") or in the popup ("popup"). */
  message: string
  /** Message per field, by the API's field name (e.g. "email", "first_name"). */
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
/** Code 6 / 401: the token is missing or no longer accepted. Checkout shows it as a toast. */
export const LOGGED_OUT = "Your session has expired. Please log in again."

/**
 * The one place that turns an error from an API call into what the visitor sees, by the API's
 * error code (API docs "Error Codes"), or the HTTP status when there is no code. Every popup and
 * form uses it: page sections, the cart, Login, Register and checkout.
 *
 * @example
 * getApiErrorDetails(new ApiError(400, "Invalid E-mail or Password", 5))
 * // { message: "Invalid E-mail or Password", fieldErrors: {}, display: "inline" }
 * getApiErrorDetails(new ApiError(400, "E-mail already taken", 4))
 * // { message: "E-mail already taken", fieldErrors: { email: "E-mail already taken" }, display: "inline" }
 * getApiErrorDetails(new ApiError(429, "Whoa, slow down!", 2))
 * // { message: "Too many requests. Please try again in a moment.", fieldErrors: {}, display: "popup" }
 * getApiErrorDetails(new TypeError("Failed to fetch")) // no network
 * // { message: "Something went wrong. Please try again.", fieldErrors: {}, display: "popup" }
 */
export function getApiErrorDetails(error: unknown): ApiErrorDetails {
  // Not an API answer at all: no network, the API is down, or a bug.
  if (!(error instanceof ApiError)) return popup(SOMETHING_WRONG)

  const { code, status } = error
  if (code === 2 || status === 429) return popup(TOO_MANY_REQUESTS)
  // Invalid input: the API says which fields, e.g. { email: "E-mail Required!" }. A 400 without
  // a code is treated the same.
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

/** Details for an error the visitor can't fix: a message for the popup, no field messages. */
function popup(message: string): ApiErrorDetails {
  return { message, fieldErrors: {}, display: "popup" }
}
