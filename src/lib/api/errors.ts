import { ApiError } from "./client"

/** What a form shows for a failed request: one general message and messages per field. */
export type ApiErrorDetails = {
  /** Shown above the form when no field message applies. */
  message: string
  /** Message per field, by the API's field name (e.g. "email", "first_name"). */
  fieldErrors: Record<string, string>
}

const EMAIL_TAKEN = "E-mail already taken"
const WRONG_LOGIN = "Invalid E-mail or Password"
const LOGGED_OUT = "Please log in again."
/** The general message, also used on its own by checkout (CheckoutProvider). */
export const SOMETHING_WRONG = "Something went wrong. Please try again."

/**
 * Turns any error from an API call into the text to show the visitor, using the API's error
 * code (or the HTTP status when there is no code).
 *
 * Used by the Login and Register forms and by checkout for now. The popups from earlier phases
 * still use `getApiErrorMessage(status)` in `components/ApiErrorDialog`; both are planned to be
 * merged into this one in the refactor branch. That is why this one has a different name.
 *
 * @example
 * getApiErrorDetails(new ApiError(400, "Invalid E-mail or Password", 5))
 * // { message: "Invalid E-mail or Password", fieldErrors: {} }
 * getApiErrorDetails(new ApiError(400, "E-mail already taken", 4))
 * // { message: "E-mail already taken", fieldErrors: { email: "E-mail already taken" } }
 * getApiErrorDetails(new ApiError(429, "Whoa, slow down!", 2)) // too many requests
 * // { message: "Something went wrong. Please try again.", fieldErrors: {} }
 * getApiErrorDetails(new TypeError("Failed to fetch")) // no network
 * // { message: "Something went wrong. Please try again.", fieldErrors: {} }
 */
export function getApiErrorDetails(error: unknown): ApiErrorDetails {
  // Not an API answer at all: no network, the API is down, or a bug.
  if (!(error instanceof ApiError)) return { message: SOMETHING_WRONG, fieldErrors: {} }

  const { code, status } = error
  // Too many requests: on purpose no rate-limit text, only the general message (Adit's call).
  // Kept as its own line so it is easy to change later.
  if (code === 2 || status === 429) return { message: SOMETHING_WRONG, fieldErrors: {} }
  // Invalid input: the API says which fields, e.g. { email: "E-mail Required!" }.
  if (code === 3) return { message: error.message, fieldErrors: error.fieldErrors }
  if (code === 4) return { message: EMAIL_TAKEN, fieldErrors: { email: EMAIL_TAKEN } }
  if (code === 5) return { message: WRONG_LOGIN, fieldErrors: {} }
  if (code === 6 || status === 401) return { message: LOGGED_OUT, fieldErrors: {} }
  // Code 0 / 500 and anything else.
  return { message: SOMETHING_WRONG, fieldErrors: {} }
}
