import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Product Detail". Base keys are mobile; "Desktop" keys hold the `lg:` overrides. */
export const styles = defineStyles({
  // ── Breadcrumb ────────────────────────────────────────────────────────────────────────
  // Sticks under the navbar, one layer below it (navbar z-20, mobile menu z-50).
  // Mobile is not in Figma, see DESIGN.md "Product detail".
  breadcrumb: "sticky top-16 z-10 bg-breadcrumb text-primary-foreground",
  breadcrumbDesktop: "lg:top-18",
  breadcrumbList:
    "mx-auto flex h-10 max-w-page items-center gap-3 px-4 text-xs font-bold uppercase",
  breadcrumbListDesktop: "lg:gap-5 lg:px-10",
  breadcrumbItem: "shrink-0",
  // Truncated so a long name never makes the page scroll sideways.
  breadcrumbCurrent: "min-w-0 truncate",
  breadcrumbLink: "transition-opacity hover:opacity-80",

  // ── Page layout ───────────────────────────────────────────────────────────────────────
  root: "mx-auto flex w-full max-w-page flex-col",
  rootDesktop: "lg:grid lg:grid-cols-[708fr_628fr] lg:gap-16 lg:pr-10",
  // The photo column (square photo, thumbnails under it): see ProductImageLightbox.styles.ts.
  // Only the loading skeleton uses these; same top space as `detailsDesktop`.
  gallery: "flex w-full flex-col self-start",
  galleryDesktop: "lg:mt-16",
  imageWrapper: "relative aspect-square w-full",
  details: "flex flex-col px-4 pt-6",
  detailsDesktop: "lg:px-0 lg:pt-16",

  // ── Title, price, description ─────────────────────────────────────────────────────────
  // The notch on the right end is a clip-path.
  badge:
    "self-start bg-primary py-1.5 pr-4 pl-2 text-xs leading-3 font-medium text-primary-foreground uppercase [clip-path:polygon(0_0,100%_0,calc(100%-8px)_50%,100%_100%,0_100%)]",
  // first:mt-0: without a badge the title starts level with the top of the photo.
  titleRow: "mt-6 flex items-baseline justify-between gap-4 first:mt-0",
  titleRowDesktop: "lg:mt-8",
  title: "text-[22px] leading-7 font-bold uppercase",
  titleDesktop: "lg:text-2xl lg:leading-8",
  price: "shrink-0 font-display text-2xl text-price",
  // The price after another size is picked: rises 8px into place (inline-block: transforms need it).
  priceRoll:
    "inline-block motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2",
  priceDesktop: "lg:text-3xl lg:leading-8",
  note: "mt-1 font-note text-sm text-foreground/70 italic",
  description: "mt-2 text-sm text-foreground/70",

  // ── Lines between sections ────────────────────────────────────────────────────────────
  divider: "mt-6 border-t border-divider",
  dashedDivider: "border-t border-dashed border-option-border",
  notesEndDivider: "border-t border-divider",
  notesEndDividerDesktop: "lg:mt-2",

  sectionLabel: "text-base leading-6 font-semibold uppercase",

  // ── Cake size ─────────────────────────────────────────────────────────────────────────
  sizeSection: "mt-4 pb-4",
  sizeSectionDesktop: "lg:mt-6",
  sizeOptions: "mt-2 grid w-full grid-cols-2 gap-4",
  sizeOptionsDesktop: "lg:mt-3 lg:grid-cols-4",
  sizeValue: "font-display text-[32px] leading-6 text-price uppercase",
  sizeUnit: "text-sm font-medium",

  // ── Terms & conditions ────────────────────────────────────────────────────────────────
  terms: "mt-6",
  termsList: "mt-2 list-disc pl-5 text-sm font-medium",

  // ── Quantity bar ──────────────────────────────────────────────────────────────────────
  // Figma: "Quantity changer is sticky at the bottom".
  quantityBar:
    "sticky bottom-0 z-10 -mx-4 mt-12 flex items-center justify-between gap-4 border-t border-foreground bg-background px-4 py-5",
  quantityBarDesktop: "lg:mx-0 lg:mt-15 lg:border-x lg:p-6",
  quantity: "flex flex-col gap-2",
  quantityLabel: "text-sm text-foreground/70 uppercase",
  // min-w: "Added" and "Adding..." keep the width of ADD TO CART, so the bar does not jump.
  addToCartButton: "min-w-40 shrink-0",
  // The check pops in (zoom + fade) when the button says "Added".
  addedLabel: "inline-flex items-center gap-1.5",
  addedIcon:
    "size-4 motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50 motion-safe:fade-in",

  // ── Loading skeleton ──────────────────────────────────────────────────────────────────
  // Same places and line heights as the real parts, so the page does not jump.
  // Light line: the default grey does not show on the dark green breadcrumb.
  skeletonBreadcrumbName: "h-3 w-32 bg-primary-foreground/30",
  skeletonImage: "aspect-square w-full rounded-none",
  skeletonBadge: "h-6 w-24 rounded-none",
  skeletonTitle: "h-7 w-2/3",
  skeletonPrice: "h-7 w-16",
  skeletonLines: "mt-2 flex flex-col gap-2",
  skeletonLineFull: "h-4 w-full",
  skeletonLineShort: "h-4 w-3/4",
  skeletonLabel: "h-5 w-32",
  skeletonSizes: "mt-2 h-44 w-full rounded-none",
  skeletonSizesDesktop: "lg:mt-3 lg:h-20",
  // Same height as a NoteField row.
  skeletonNoteRow: "flex flex-col gap-2 py-4",
  skeletonHint: "h-4 w-48",
})
