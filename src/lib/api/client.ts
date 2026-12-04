/*
 * The one place that talks to the Natron API (https://api-natron.antikode.dev/docs).
 * Services such as `lib/api/products/products.ts` call `apiFetch` instead of `fetch`, so the base URL and
 * the error handling are written once.
 */

/** From `.env.local` (see `.env.example`), e.g. "https://api-natron.antikode.dev/api". */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

/** Every API response is wrapped like this (see "Error Response Format" in the API docs). */
type ApiResponse<T> =
  { success: true; data: T } | { success: false; message: string; code?: number }

/**
 * Thrown when the API answers with an error. It keeps the HTTP status, so the page can show
 * the right message (429 = "too many requests").
 */
export class ApiError extends Error {
  /** HTTP status, e.g. 429 for "too many requests" or 500 for a server error. */
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

/**
 * GETs `path` from the API and returns the `data` part of the response.
 * There is no automatic retry: an error (including 429) is thrown straight away, and the page
 * lets the user try again.
 *
 * @example
 * const items = await apiFetch<ApiProductListItem[]>("/all-products")
 */
export async function apiFetch<T>(path: string): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local.")
  }

  const response = await fetch(`${API_BASE_URL}${path}`)
  const body = await readJson<T>(response)

  // fetch does not throw on 4xx/5xx answers, so the status has to be checked here. The API also
  // says `success: false` in the body when something went wrong.
  if (!response.ok || !body?.success) {
    const message = body && !body.success ? body.message : response.statusText
    throw new ApiError(response.status, message || "Request failed")
  }

  return body.data
}

/** The parsed body, or null when the API sent something that is not JSON (e.g. an HTML page). */
async function readJson<T>(response: Response): Promise<ApiResponse<T> | null> {
  try {
    return (await response.json()) as ApiResponse<T>
  } catch {
    return null
  }
}
