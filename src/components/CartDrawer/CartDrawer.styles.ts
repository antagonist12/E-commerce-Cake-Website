import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Add to Cart" (cart panel) and "Edit Cart": desktop 1440, mobile 360. Delivery:
 * "Choose Delivery Date".
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 *
 * The panel itself, plus the parts every view shares (header, body, BACK). Each view has its
 * own styles in `./components/<View>/<View>.styles.ts`.
 * The panel overrides use `data-[side=...]:` so they beat shadcn's own side styles.
 */
export const styles = defineStyles({
  // Plain black backdrop at 60%, no blur (Adit's call; shadcn's default is lighter and blurred).
  overlay: "bg-black/60 supports-backdrop-filter:backdrop-blur-none",

  // ── Panel ─────────────────────────────────────────────────────────────────────────────
  // Mobile: comes up from the bottom and fills the whole screen. Paper texture like the page.
  panel:
    "gap-0 bg-background bg-(image:--page-texture) p-0 text-foreground bg-blend-multiply data-[side=bottom]:h-dvh data-[side=bottom]:border-t-0",
  // Desktop: panel on the right, full height. 480px wide (Figma 382px, widened by Adit).
  // Change the width here.
  panelDesktop:
    "data-[side=right]:w-[480px] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none",

  // ── Shared by the views ───────────────────────────────────────────────────────────────
  header: "flex flex-col px-4 pt-6 pb-4",
  headerDesktop: "lg:px-5",
  // Scrolls on its own when the content is long; header and footer stay put.
  body: "flex-1 overflow-y-auto px-4",
  bodyDesktop: "lg:px-5",
  // BACK (Edit Cart, Delivery): green, medium weight, top left. Button variant "text".
  backButton: "self-start font-medium text-primary",
})
