import {
  EMAIL_TAKEN,
  LOGGED_OUT,
  SOMETHING_WRONG,
  TOO_MANY_REQUESTS,
  WRONG_LOGIN,
} from "@/lib/messages"

import { ApiError } from "./client"

/** "inline": the visitor can fix it in the form; "popup": they can't (server, 429, network). */
export type ApiErrorDisplay = "inline" | "popup"

export type ApiErrorDetails = {
  message: string
  /** By the API's field name, e.g. "first_name". */
  fieldErrors: Record<string, string>
  display: ApiErrorDisplay
}

/**
 * Turns an API error (code or HTTP status) into what the visitor sees and how to show it. The texts are in `lib/messages.ts`.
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
