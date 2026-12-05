import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * The panel and the parts every view shares (views style themselves). Overrides use
 * `data-[side=...]:` to beat shadcn's own side styles.
 */
export const styles = defineStyles({
  // Not shadcn's blurred default: see DESIGN.md "Cart".
  overlay: "bg-black/60 supports-backdrop-filter:backdrop-blur-none",

  // ── Panel ─────────────────────────────────────────────────────────────────────────────
  panel:
    "gap-0 bg-background bg-(image:--page-texture) p-0 text-foreground bg-blend-multiply data-[side=bottom]:h-dvh data-[side=bottom]:border-t-0",
  // 480px wide (Figma 382px), see DESIGN.md "Cart".
  panelDesktop:
    "data-[side=right]:w-[480px] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none",

  // ── Shared by the views ───────────────────────────────────────────────────────────────
  header: "flex flex-col px-4 pt-6 pb-4",
  headerDesktop: "lg:px-5",
  body: "flex-1 overflow-y-auto px-4",
  bodyDesktop: "lg:px-5",
  backButton: "self-start font-medium text-primary",
})
