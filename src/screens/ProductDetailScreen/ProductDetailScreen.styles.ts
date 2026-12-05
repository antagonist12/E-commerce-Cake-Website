import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Product Detail": desktop frame 1440, mobile frame 360.
 * Keys without a suffix are mobile (base). Keys ending in "Desktop" hold the `lg:` overrides.
 */
export const styles = defineStyles({
  // ── Breadcrumb ────────────────────────────────────────────────────────────────────────
  // Figma: 40px bar in dark army green, 12/16 bold uppercase white, padding 0 40px (desktop).
  // Always sticks right under the navbar, one layer below it (navbar is z-20, the mobile
  // menu panel is z-50). Mobile is not in Figma (Adit's request): navbar is 64px there.
  breadcrumb: "sticky top-16 z-10 bg-breadcrumb text-primary-foreground",
  breadcrumbDesktop: "lg:top-18",
  breadcrumbList:
    "mx-auto flex h-10 max-w-page items-center gap-3 px-4 text-xs font-bold uppercase",
  breadcrumbListDesktop: "lg:gap-5 lg:px-10",
  breadcrumbItem: "shrink-0",
  // Last item (product name): cut with "..." if it does not fit, so the page never scrolls sideways.
  breadcrumbCurrent: "min-w-0 truncate",
  breadcrumbLink: "transition-opacity hover:opacity-80",

  // ── Page layout ───────────────────────────────────────────────────────────────────────
  // Mobile: photo on top, info below.
  root: "mx-auto flex w-full max-w-page flex-col",
  // Desktop: photo 708px wide on the left, 64px gap, info 628px wide, 40px from the right.
  rootDesktop: "lg:grid lg:grid-cols-[708fr_628fr] lg:gap-16 lg:pr-10",
  // self-start: the photo keeps its own square height instead of stretching to the height of the
  // info column. Mobile: full width right under the breadcrumb, no space above (unchanged).
  imageWrapper: "relative aspect-square w-full self-start",
  // Desktop: 64px from the top, the same as the info column (`detailsDesktop` pt-16), so the top
  // of the photo lines up with the first thing on the right (the badge, or the title).
  imageWrapperDesktop: "lg:mt-16",
  image: "object-cover",
  // Mobile: 24px below the photo, 16px from the sides. Desktop: 64px from the top.
  details: "flex flex-col px-4 pt-6",
  detailsDesktop: "lg:px-0 lg:pt-16",

  // ── Title, price, description ─────────────────────────────────────────────────────────
  // Figma: badge with a notch cut into its right end, 12/12 medium, padding 6px 8px.
  badge:
    "self-start bg-primary py-1.5 pr-4 pl-2 text-xs leading-3 font-medium text-primary-foreground uppercase [clip-path:polygon(0_0,100%_0,calc(100%-8px)_50%,100%_100%,0_100%)]",
  // first:mt-0: with no badge above it, the title is the first item and starts at the top of the
  // column, level with the top of the photo.
  titleRow: "mt-6 flex items-baseline justify-between gap-4 first:mt-0",
  titleRowDesktop: "lg:mt-8",
  // Mobile 22/28, desktop 24/32 (Montserrat bold, uppercase).
  title: "text-[22px] leading-7 font-bold uppercase",
  titleDesktop: "lg:text-2xl lg:leading-8",
  // Mobile 24, desktop 30/32 (Rozha One).
  price: "shrink-0 font-display text-2xl text-price",
  priceDesktop: "lg:text-3xl lg:leading-8",
  // "*Only available in Surabaya" under the title and price (same look as on the product card).
  note: "mt-1 font-note text-sm text-foreground/70 italic",
  description: "mt-2 text-sm text-foreground/70",

  // ── Lines between sections ────────────────────────────────────────────────────────────
  divider: "mt-6 border-t border-divider",
  dashedDivider: "border-t border-dashed border-option-border",
  // Solid line after the greeting card. Desktop has 8px more space above it.
  notesEndDivider: "border-t border-divider",
  notesEndDividerDesktop: "lg:mt-2",

  // Figma: Montserrat SemiBold 16/24, uppercase.
  sectionLabel: "text-base leading-6 font-semibold uppercase",

  // ── Cake size ─────────────────────────────────────────────────────────────────────────
  sizeSection: "mt-4 pb-4",
  sizeSectionDesktop: "lg:mt-6",
  // Mobile: 2 columns. Desktop: 4 columns. Gap 16px. The options are the shadcn ToggleGroup
  // with variant "size-option" and size "option" (dashed box, 2px green when picked).
  sizeOptions: "mt-2 grid w-full grid-cols-2 gap-4",
  sizeOptionsDesktop: "lg:mt-3 lg:grid-cols-4",
  // Figma: Rozha One 32/24 in the price color, "cm" Montserrat Medium 14/20.
  sizeValue: "font-display text-[32px] leading-6 text-price uppercase",
  sizeUnit: "text-sm font-medium",

  // ── Terms & conditions ────────────────────────────────────────────────────────────────
  terms: "mt-6",
  // Figma: Montserrat Medium 14/20, bullets indented.
  termsList: "mt-2 list-disc pl-5 text-sm font-medium",

  // ── Quantity bar ──────────────────────────────────────────────────────────────────────
  // Figma note: "Quantity changer is sticky at the bottom". Mobile: full width, line on top.
  quantityBar:
    "sticky bottom-0 z-10 -mx-4 mt-12 flex items-center justify-between gap-4 border-t border-foreground bg-background px-4 py-5",
  // Desktop: a box in the info column with lines on top and both sides, padding 24px.
  quantityBarDesktop: "lg:mx-0 lg:mt-15 lg:border-x lg:p-6",
  quantity: "flex flex-col gap-2",
  quantityLabel: "text-sm text-foreground/70 uppercase",
  // The +/- control is the shared QuantityStepper.
  // Figma button: Montserrat bold 14/20 uppercase, padding 14px 24px, 48px tall
  // (Button primary, cta-lg).
  addToCartButton: "shrink-0",

  // ── Loading skeleton ──────────────────────────────────────────────────────────────────
  // Grey shapes in the same places as the real parts, so the page does not jump when the
  // product arrives. Heights follow the real text line heights.
  // Product name in the breadcrumb: a light line, because the default grey does not show on the
  // dark green bar.
  skeletonBreadcrumbName: "h-3 w-32 bg-primary-foreground/30",
  // The photo box: square from its own width (aspect-square), so it is exactly the size of the
  // real photo and never stretches to the height of the info column.
  skeletonImage: "aspect-square w-full rounded-none",
  skeletonBadge: "h-6 w-24 rounded-none",
  skeletonTitle: "h-7 w-2/3",
  skeletonPrice: "h-7 w-16",
  skeletonLines: "mt-2 flex flex-col gap-2",
  skeletonLineFull: "h-4 w-full",
  skeletonLineShort: "h-4 w-3/4",
  skeletonLabel: "h-5 w-32",
  // Cake size options: two rows of 80px boxes on mobile (2 columns), one row on desktop.
  skeletonSizes: "mt-2 h-44 w-full rounded-none",
  skeletonSizesDesktop: "lg:mt-3 lg:h-20",
  // Same height as a NoteField row: label, hint, 16px above and below.
  skeletonNoteRow: "flex flex-col gap-2 py-4",
  skeletonHint: "h-4 w-48",
})
