/*
 * The one place that talks to the Natron API (https://api-natron.antikode.dev/docs).
 * Services such as `lib/api/products/products.ts` and `lib/api/cart/cart.ts` call `apiFetch`
 * instead of `fetch`, so the base URL, the JSON body and the error handling are written once.
 */

/** From `.env.local` (see `.env.example`), e.g. "https://api-natron.antikode.dev/api". */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

/**
 * One item of `errors` in an error response. A field problem has `error` (the field name, e.g.
 * "email" or "first_name"); other items (e.g. GraphQL errors) only have a `message`.
 */
type ApiErrorItem = { error?: string; message?: string }

/** Every API response is wrapped like this (see "Error Response Format" in the API docs). */
type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; message: string; code?: number; errors?: ApiErrorItem[] }

/**
 * Thrown when the API answers with an error. It keeps what the page needs to show the right
 * message: the HTTP status, the API's own error code, and which fields were wrong.
 */
export class ApiError extends Error {
  /** HTTP status, e.g. 429 for "too many requests" or 500 for a server error. */
  readonly status: number
  /**
   * The API's error code, when it sends one (API docs "Error Codes"): 0 server error,
   * 2 too many requests, 3 invalid input, 4 e-mail already taken, 5 wrong e-mail or password,
   * 6 not logged in.
   */
  readonly code?: number
  /**
   * Message per field, by the API's field name, e.g. { email: "E-mail Required!" }. Only the
   * first message of each field is kept. Empty when the API named no fields.
   */
  readonly fieldErrors: Record<string, string>

  constructor(
    status: number,
    message: string,
    code?: number,
    fieldErrors: Record<string, string> = {}
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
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
    const errorBody = body && !body.success ? body : null
    throw new ApiError(
      response.status,
      errorBody?.message || response.statusText || "Request failed",
      errorBody?.code,
      toFieldErrors(errorBody?.errors)
    )
  }

  return body.data
}

/**
 * Turns the API's `errors` list into one message per field. Items without a field name (e.g.
 * GraphQL errors) are skipped; when a field has several messages, the first one is kept.
 *
 * @example
 * toFieldErrors([{ error: "email", message: "E-mail Required!" }, { message: "GraphQL error" }])
 * // { email: "E-mail Required!" }
 */
function toFieldErrors(items: ApiErrorItem[] | undefined) {
  const fieldErrors: Record<string, string> = {}
  for (const item of items ?? []) {
    if (typeof item.error === "string" && item.message && !(item.error in fieldErrors)) {
      fieldErrors[item.error] = item.message
    }
  }
  return fieldErrors
}

/** The parsed body, or null when the API sent something that is not JSON (e.g. an HTML page). */
async function readJson<T>(response: Response): Promise<ApiResponse<T> | null> {
  try {
    return (await response.json()) as ApiResponse<T>
  } catch {
    return null
  }
}
