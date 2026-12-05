import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Shop page styles.
 *
 * - Keys without a suffix are the mobile (base) styles.
 * - Keys ending in "Desktop" hold the `lg:` overrides (1024px and up). The screen joins them
 *   with cn(base, desktop).
 *
 * Figma frames: mobile 360 wide, desktop 1440 wide.
 */
export const styles = defineStyles({
  // Mobile: 32px below the navbar, padding 0 16px, 32px between header and grid, 48px before
  // the footer. The gap only sits between parts that are shown, so when the grid is not shown
  // (API error) no empty space is left under the header.
  root: "mx-auto flex w-full max-w-page flex-col gap-8 px-4 pt-8 pb-12",
  // Desktop: 60px below the navbar, padding 0 40px, 40px between header and grid, 80px before
  // the footer.
  rootDesktop: "lg:gap-10 lg:px-10 lg:pt-15 lg:pb-20",

  // ── Header ────────────────────────────────────────────────────────────────────────────
  header: "flex flex-col gap-1",
  // Figma: 22/28 (mobile), 30/40 (desktop), bold, uppercase.
  title: "text-[22px] leading-7 font-bold uppercase",
  titleDesktop: "lg:text-3xl lg:leading-10",
  // Figma: EB Garamond italic at 50% black, 14/20 (mobile), 18/24 (desktop).
  priceNote: "font-note text-sm text-foreground/70 italic",
  priceNoteDesktop: "lg:text-lg lg:leading-6",

  // ── Product grid ──────────────────────────────────────────────────────────────────────
  // Figma mobile: 2 columns, 16px between columns, 24px between rows.
  grid: "grid grid-cols-2 gap-x-4 gap-y-6",
  // Figma desktop: 4 columns (322px each at 1440), 24px between columns, 40px between rows.
  gridDesktop: "lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10",
  // Not in Figma: the API sent no products.
  empty: "py-16 text-center text-sm text-foreground/70",
})
