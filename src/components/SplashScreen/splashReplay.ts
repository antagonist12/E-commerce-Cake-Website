/** sessionStorage: the opening screen was shown in this browser session. */
export const SPLASH_SEEN_KEY = "union-splash-seen"

/**
 * sessionStorage flag: set on Login or Register (see Navbar) so the opening screen shows again
 * on return to Home. Any other page clears it; the opening screen removes it when used.
 */
export const SPLASH_REPLAY_KEY = "union-splash-replay"

/** Storage can be blocked (private mode): then there is simply no replay. */
export function setSplashReplay(on: boolean) {
  try {
    if (on) window.sessionStorage.setItem(SPLASH_REPLAY_KEY, "1")
    else window.sessionStorage.removeItem(SPLASH_REPLAY_KEY)
  } catch {
    // Fine.
  }
}
