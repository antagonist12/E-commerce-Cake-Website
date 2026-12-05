/* The one place that calls the Natron API (https://api-natron.antikode.dev/docs). */

/** From `.env.local` (see `.env.example`). */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

/** A field problem has `error` (the field name); others (e.g. GraphQL errors) only a `message`. */
type ApiErrorItem = { error?: string; message?: string }

type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; message: string; code?: number; errors?: ApiErrorItem[] }

/** An API error answer, with what the page needs to pick the message. */
export class ApiError extends Error {
  readonly status: number
  /**
   * 0 server error, 2 too many requests, 3 invalid input, 4 e-mail taken, 5 wrong login,
   * 6 not logged in (API docs "Error Codes").
   */
  readonly code?: number
  /** First message per API field name, e.g. { email: "E-mail Required!" }. */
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

type ApiFetchOptions = {
  method?: "GET" | "POST"
  /** Sent as JSON. */
  body?: unknown
  /** Sent as `Authorization` as is: the API wants the raw token, no "Bearer ". */
  accessToken?: string
}

/**
 * Returns the response's `data`; throws `ApiError` on an error. No automatic retry (also not on
 * 429): the page lets the visitor try again.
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

  // fetch does not throw on 4xx/5xx; the API also flags errors with `success: false`.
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
 * First message per field; items without a field name are skipped.
 *
 * @example toFieldErrors([{ error: "email", message: "Required!" }]) // { email: "Required!" }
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

/** Null when the body is not JSON (e.g. an nginx error page). */
async function readJson<T>(response: Response): Promise<ApiResponse<T> | null> {
  try {
    return (await response.json()) as ApiResponse<T>
  } catch {
    return null
  }
}
