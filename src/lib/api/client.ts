/*
 * The one place that talks to the Natron API (https://api-natron.antikode.dev/docs).
 * Services such as `lib/api/products/products.ts` and `lib/api/cart/cart.ts` call `apiFetch`
 * instead of `fetch`, so the base URL, the JSON body and the error handling are written once.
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

/** Extra options for `apiFetch`. Leave them out for a plain GET. */
type ApiFetchOptions = {
  /** "GET" (default) or "POST". */
  method?: "GET" | "POST"
  /** Sent as JSON. Setting it also sets the `Content-Type: application/json` header. */
  body?: unknown
  /**
   * The logged-in customer's token. Sent as the `Authorization` header exactly as it is (the API
   * wants the raw token, no "Bearer "). Leave it out for calls that need no login.
   */
  accessToken?: string
}

/**
 * Calls `path` on the API and returns the `data` part of the response. A GET by default; pass
 * `method` and `body` for a POST.
 * There is no automatic retry: an error (including 429) is thrown straight away, and the page
 * lets the user try again.
 *
 * @example
 * const items = await apiFetch<ApiProductListItem[]>("/all-products")
 * const cart = await apiFetch<ApiCart>("/createCart", { method: "POST", body: { variantId, quantity: 1 } })
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local.")
  }

  const { method = "GET", body: requestBody, accessToken } = options
  const hasBody = requestBody !== undefined
  const headers: Record<string, string> = {}
  if (hasBody) headers["Content-Type"] = "application/json"
  if (accessToken) headers.Authorization = accessToken

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: hasBody ? JSON.stringify(requestBody) : undefined,
  })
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
