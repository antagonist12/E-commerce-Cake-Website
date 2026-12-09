/** sessionStorage: the last page visited that is not a "Coming soon" page. */
const LAST_PAGE_KEY = "union-last-page"

/** Storage can be blocked (private mode): then BACK simply goes Home. */
export function saveLastPage(path: string) {
  try {
    window.sessionStorage.setItem(LAST_PAGE_KEY, path)
  } catch {
    // Fine.
  }
}

export function clearLastPage() {
  try {
    window.sessionStorage.removeItem(LAST_PAGE_KEY)
  } catch {
    // Fine.
  }
}

export function getLastPage(): string | null {
  try {
    return window.sessionStorage.getItem(LAST_PAGE_KEY)
  } catch {
    return null
  }
}
