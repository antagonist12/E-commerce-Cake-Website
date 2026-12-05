/* The token is a cookie (not localStorage): the server could read it, and it expires by itself. */

const TOKEN_COOKIE = "accessToken"

export function readTokenCookie() {
  const prefix = `${TOKEN_COOKIE}=`
  const cookie = document.cookie.split("; ").find((part) => part.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null
}

/** `Secure` only on https: plain http on localhost would drop a Secure cookie. */
export function writeTokenCookie(accessToken: string, expiresAt: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  const expires = new Date(expiresAt).toUTCString()
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(accessToken)}; expires=${expires}; path=/; SameSite=Lax${secure}`
}

export function deleteTokenCookie() {
  document.cookie = `${TOKEN_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`
}

/**
 * `?redirect=` when it is a path on this site, else Home (no open redirect to another site).
 *
 * @example getRedirectTarget("?redirect=/checkout") // "/checkout"
 * @example getRedirectTarget("?redirect=//evil.example") // "/"
 */
export function getRedirectTarget(search: string) {
  const target = new URLSearchParams(search).get("redirect")
  // Browsers read "//x" and "/\x" as another site, so the second character must be neither.
  const isSitePath =
    target !== null && target.startsWith("/") && target[1] !== "/" && target[1] !== "\\"
  return isSitePath ? target : "/"
}
