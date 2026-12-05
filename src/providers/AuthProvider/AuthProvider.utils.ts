/*
 * The login token is kept in a cookie, written and read in the browser (no library). A cookie
 * (rather than localStorage) can later also be read by the server, and it expires on its own at
 * the time the API gives.
 */

/** Name of the cookie that holds the customer's access token. */
const TOKEN_COOKIE = "accessToken"

/** The saved token, or null when there is none (never logged in, logged out, or expired). */
export function readTokenCookie() {
  const prefix = `${TOKEN_COOKIE}=`
  const cookie = document.cookie.split("; ").find((part) => part.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null
}

/**
 * Saves the token until `expiresAt` (the API's expiry date). Whole site (`path=/`), not sent
 * when another site links here with a POST (`SameSite=Lax`), and only over https when the site
 * runs on https (`Secure`; plain http on localhost would drop a Secure cookie).
 */
export function writeTokenCookie(accessToken: string, expiresAt: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  const expires = new Date(expiresAt).toUTCString()
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(accessToken)}; expires=${expires}; path=/; SameSite=Lax${secure}`
}

/** Removes the token (logout, or a token the API no longer accepts). */
export function deleteTokenCookie() {
  document.cookie = `${TOKEN_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`
}

/**
 * Where to go after logging in: the `?redirect=` of the current page when it is a path on this
 * site, otherwise Home. Only paths starting with a single "/" are accepted, so a link like
 * `/login?redirect=https://evil.example` cannot send the visitor to another site.
 *
 * @example
 * getRedirectTarget("?redirect=/checkout") // "/checkout"
 * getRedirectTarget("?redirect=//evil.example") // "/"
 * getRedirectTarget("") // "/"
 */
export function getRedirectTarget(search: string) {
  const target = new URLSearchParams(search).get("redirect")
  // Browsers read "//x" and "/\x" as another site, so the second character must be neither.
  const isSitePath =
    target !== null && target.startsWith("/") && target[1] !== "/" && target[1] !== "\\"
  return isSitePath ? target : "/"
}
