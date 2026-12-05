import { ApiError } from "@/lib/api/client"

/** HTTP status the API sends when we go over its rate limit. */
const TOO_MANY_REQUESTS = 429

/**
 * The message shown to the user for an API error status.
 *
 * @example
 * getApiErrorMessage(429) // "Too many requests. Please try again in a moment."
 * getApiErrorMessage(500) // "Something went wrong. Please try again."
 * getApiErrorMessage(undefined) // "Something went wrong. Please try again."
 */
export function getApiErrorMessage(status: number | undefined) {
  if (status === TOO_MANY_REQUESTS) return "Too many requests. Please try again in a moment."
  return "Something went wrong. Please try again."
}

/** The HTTP status of a caught error, or undefined when it is not an API error (e.g. no network). */
export function getErrorStatus(error: unknown) {
  return error instanceof ApiError ? error.status : undefined
}
