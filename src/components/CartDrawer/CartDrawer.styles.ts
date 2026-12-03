import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Add to Cart" (cart panel) and "Edit Cart": desktop 1440 (nodes 83:15023, 84:18710),
 * mobile 360 (nodes 123:3571, 123:4365). Delivery: "Choose Delivery Date" (desktop 83:15853,
 * 86:30, 86:214; mobile 234:4939).
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 *
 * The panel overrides use `data-[side=...]:` so they beat shadcn's own side styles.
 */
export const styles = defineStyles({
  // Plain black backdrop at 60%, no blur (Adit's call; shadcn's default is lighter and blurred).
  overlay: "bg-black/60 supports-backdrop-filter:backdrop-blur-none",

  // ── Panel ─────────────────────────────────────────────────────────────────────────────
  // Mobile: comes up from the bottom and fills the whole screen. Paper texture like the page.
  panel:
    "gap-0 bg-background bg-(image:--page-texture) p-0 text-foreground data-[side=bottom]:h-dvh data-[side=bottom]:border-t-0",
  // Desktop: panel on the right, full height. 480px wide (Figma 382px, widened by Adit).
  // Change the width here.
  panelDesktop:
    "data-[side=right]:w-[480px] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none",

  // ── Header ────────────────────────────────────────────────────────────────────────────
  header: "flex flex-col px-4 pt-6 pb-4",
  headerDesktop: "lg:px-5",
  titleRow: "flex items-center justify-between",
  // Figma: Montserrat bold 24/32, uppercase.
  title: "text-2xl leading-8 font-bold text-foreground uppercase",
  closeButton: "flex size-6 cursor-pointer items-center justify-center",
  closeIcon: "size-6 stroke-[1.5]",
  // Figma: EB Garamond italic 14 at 50%.
  priceNote: "font-note text-sm text-foreground/50 italic",

  // ── Lines ─────────────────────────────────────────────────────────────────────────────
  // Scrolls on its own when the cart is long; header and footer stay put.
  body: "flex-1 overflow-y-auto px-4",
  bodyDesktop: "lg:px-5",
  // Dashed line between items, as in Figma.
  lines: "flex flex-col divide-y divide-dashed divide-option-border",
  item: "flex gap-4 py-4 first:pt-0",
  itemImageWrapper: "relative size-20 shrink-0",
  itemImage: "object-cover",
  itemInfo: "flex min-w-0 flex-1 flex-col",
  itemTopRow: "flex items-baseline justify-between gap-3",
  itemName: "text-sm leading-5 font-semibold uppercase",
  itemPrice: "shrink-0 font-display text-base text-price",
  itemDetails: "text-sm text-foreground/70",
  itemBottomRow: "mt-auto flex items-center justify-between pt-3",
  // Figma: "1x" with the number in Rozha One.
  itemQuantity: "text-xs",
  itemQuantityNumber: "font-display text-base",
  itemActions: "flex gap-3",
  textButton: "cursor-pointer text-xs font-medium uppercase transition-opacity hover:opacity-70",
  // Not in Figma: shown after every item is removed.
  empty: "py-8 text-sm text-foreground/70",

  // ── Subtotal bar ──────────────────────────────────────────────────────────────────────
  // Figma: white bar with a dark line on top, at the bottom of the panel.
  footer: "border-t border-foreground bg-background px-4 pt-6 pb-4",
  subtotalRow: "flex items-baseline justify-between px-3 pb-5",
  subtotalLabel: "text-sm text-foreground/70 uppercase",
  subtotalValue: "font-display text-2xl text-price",
  // Figma: full-width army green button, 48px tall, Montserrat bold 14 uppercase.
  primaryButton:
    "h-12 w-full cursor-pointer bg-primary text-sm font-bold text-primary-foreground uppercase transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50",

  // ── Edit view (Figma "Edit Cart") ─────────────────────────────────────────────────────
  backButton:
    "cursor-pointer self-start text-sm font-medium text-primary uppercase transition-opacity hover:opacity-80",
  editTitle:
    "mt-4 border-b border-divider pb-4 text-xl leading-7 font-bold text-foreground uppercase",
  // Lines between the notes (dashed) and above the quantity (solid), as in Figma.
  dashedDivider: "border-t border-dashed border-option-border",
  solidDivider: "border-t border-divider",
  editQuantityRow: "flex items-center justify-between py-4",
  editPrice: "font-display text-xl text-price",
  // UPDATE button sits at the bottom with no bar behind it.
  editFooter: "px-4 pb-4",
  quantityControls: "flex items-center gap-4",
  // Same 32px circles as the product page.
  quantityButton:
    "flex size-8 cursor-pointer items-center justify-center rounded-full border border-primary text-primary transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:border-foreground/30 disabled:text-foreground/30 disabled:hover:opacity-100",
  quantityIcon: "size-5 stroke-[1.5]",
  quantityValue: "w-6 text-center font-display text-xl",
  // ── Delivery view (Figma "Choose Delivery Date") ─────────────────────────────────────
  srOnly: "sr-only",
  // Mobile: the fields fill the panel and the button sits at the bottom.
  deliveryBody: "flex flex-1 flex-col gap-6 overflow-y-auto px-4",
  // Desktop: the button sits right under the fields (Figma 1440).
  deliveryBodyDesktop: "lg:flex-none lg:px-5",
  deliveryFooter: "px-4 pt-6 pb-4",
  deliveryFooterDesktop: "lg:px-5",
  field: "flex flex-col",
  // Figma: Montserrat SemiBold 14, uppercase, grey.
  fieldLabel: "text-sm font-semibold text-foreground/70 uppercase",
  // Figma: no box, only a line under the value. Value 18px; placeholder grey.
  fieldControl: cva(
    "flex h-12 w-full cursor-pointer items-center justify-between gap-2 border-b border-divider text-left text-lg outline-none focus-visible:border-foreground",
    {
      variants: {
        empty: {
          true: "text-foreground/50",
          false: "text-foreground",
        },
      },
    }
  ),
  fieldIcon: "size-5 shrink-0 text-foreground",
  // Figma: white box with a thin border under the date field.
  calendarPopover: "w-auto rounded-none bg-background p-0 shadow-none ring-1 ring-foreground/30",
  calendar: "p-3 [--cell-size:--spacing(8)]",
  // The shadcn Select and Input, restyled to the same underline field.
  selectTrigger:
    "w-full cursor-pointer rounded-none border-0 border-b border-divider px-0 text-lg text-foreground focus-visible:border-foreground focus-visible:ring-0 data-placeholder:text-foreground/50 data-[size=default]:h-12 [&>svg]:size-5 [&>svg]:text-foreground",
  selectContent: "rounded-none bg-background p-0 shadow-none ring-1 ring-foreground/30",
  // Figma: picked slot is dark red with a white tick on the left.
  selectItem:
    "cursor-pointer rounded-none py-2 pr-2 pl-8 text-base uppercase focus:bg-foreground/5 data-[state=checked]:bg-price data-[state=checked]:text-primary-foreground data-[state=checked]:focus:bg-price data-[state=checked]:focus:**:text-primary-foreground [&>span:first-child]:right-auto [&>span:first-child]:left-2",
  phoneInput:
    "h-12 rounded-none border-0 border-b border-divider px-0 text-lg placeholder:text-foreground/50 focus-visible:border-foreground focus-visible:ring-0 aria-invalid:border-destructive aria-invalid:ring-0 md:text-lg",
  fieldHint: "mt-2 text-xs leading-5 text-foreground/80",
  // Same look as the note error (NoteField).
  fieldError: "mt-1 text-xs text-destructive",
})
