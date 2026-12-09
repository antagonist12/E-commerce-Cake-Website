import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Product Detail". Base keys are mobile; "Desktop" keys hold the `lg:` overrides. */
export const styles = defineStyles({
  // Breadcrumb: sticks under the navbar (navbar z-20, mobile menu z-50)
  breadcrumb: "sticky top-16 z-10 bg-breadcrumb text-primary-foreground",
  breadcrumbDesktop: "lg:top-18",
  breadcrumbList:
    "mx-auto flex h-10 max-w-page items-center gap-3 px-4 text-xs font-bold uppercase",
  breadcrumbListDesktop: "lg:gap-5 lg:px-10",
  breadcrumbItem: "shrink-0",
  // Truncated, so a long name never scrolls the page sideways.
  breadcrumbCurrent: "min-w-0 truncate",
  breadcrumbLink: "transition-opacity hover:opacity-80",

  // Page layout
  root: "mx-auto flex w-full max-w-page flex-col",
  rootDesktop: "lg:grid lg:grid-cols-[708fr_628fr] lg:gap-16 lg:pr-10",
  // The photo column: see ProductImageLightbox.styles.ts. Only the skeleton uses these.
  gallery: "flex w-full flex-col self-start",
  galleryDesktop: "lg:mt-16",
  imageWrapper: "relative aspect-square w-full",
  details: "flex flex-col px-4 pt-6",
  detailsDesktop: "lg:px-0 lg:pt-16",

  // Title, price, description
  badge:
    "self-start rounded-full bg-primary px-3 py-1.5 text-xs leading-3 font-medium text-primary-foreground uppercase",
  // first:mt-0: without a badge the title lines up with the top of the photo.
  titleRow: "mt-6 flex items-baseline justify-between gap-4 first:mt-0",
  titleRowDesktop: "lg:mt-8",
  title: "text-[22px] leading-7 font-bold uppercase",
  titleDesktop: "lg:text-2xl lg:leading-8",
  price: "shrink-0 font-display text-2xl text-price",
  // Price rises into place after a size is picked (inline-block: transforms need it)
  priceRoll:
    "inline-block motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2",
  priceDesktop: "lg:text-3xl lg:leading-8",
  note: "mt-1 font-note text-sm text-foreground/70 italic",
  description: "mt-2 text-sm text-foreground/70",

  // Lines between sections
  divider: "mt-6 border-t border-divider",
  dashedDivider: "border-t border-dashed border-option-border",
  notesEndDivider: "border-t border-divider",
  notesEndDividerDesktop: "lg:mt-2",

  sectionLabel: "text-base leading-6 font-semibold uppercase",

  // Cake size
  sizeSection: "mt-4 pb-4",
  sizeSectionDesktop: "lg:mt-6",
  sizeOptions: "mt-2 grid w-full grid-cols-2 gap-4",
  sizeOptionsDesktop: "lg:mt-3 lg:grid-cols-4",
  sizeValue: "font-display text-[32px] leading-6 text-price uppercase",
  sizeUnit: "text-sm font-medium",
  sizeContent: "flex flex-col items-center",
  sizeContentSoldOut: "flex flex-col items-center opacity-50",
  // Not in Figma: a small label over a sold-out size, centered on the box.
  sizeSoldOut:
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-full bg-foreground px-2.5 py-1 text-[11px] leading-none font-bold whitespace-nowrap text-background uppercase",

  // Terms & conditions
  terms: "mt-6",
  termsList: "mt-2 list-disc pl-5 text-sm font-medium",

  // Quantity bar: sticky at the bottom (Figma)
  quantityBar:
    "sticky bottom-0 z-10 -mx-4 mt-12 flex items-center justify-between gap-3 border-t border-foreground bg-background px-4 py-2.5",
  quantityBarDesktop: "lg:mx-0 lg:mt-15 lg:rounded-2xl lg:border lg:p-6",
  // Mobile: tighter, so the bar takes less of the screen (about 76px).
  quantity: "flex flex-col gap-0.5 lg:gap-2",
  quantityLabel: "text-[11px] leading-4 text-foreground/70 uppercase lg:text-sm lg:leading-5",
  // min-w: "Added" and "Adding..." keep the width of ADD TO CART.
  addToCartButton: "min-w-36 shrink-0 lg:min-w-40",
  // The check pops in (zoom + fade) when the button says "Added".
  addedLabel: "inline-flex items-center gap-1.5",
  addedIcon:
    "size-4 motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50 motion-safe:fade-in",

  // Loading skeleton: same places and line heights as the real parts, so nothing jumps.
  // Light line: the default grey is lost on the dark green breadcrumb.
  skeletonBreadcrumbName: "h-3 w-32 bg-primary-foreground/30",
  skeletonImage: "aspect-square w-full rounded-2xl",
  skeletonBadge: "h-6 w-24 rounded-full",
  skeletonTitle: "h-7 w-2/3",
  skeletonPrice: "h-7 w-16",
  skeletonLines: "mt-2 flex flex-col gap-2",
  skeletonLineFull: "h-4 w-full",
  skeletonLineShort: "h-4 w-3/4",
  skeletonLabel: "h-5 w-32",
  skeletonSizes: "mt-2 h-44 w-full rounded-xl",
  skeletonSizesDesktop: "lg:mt-3 lg:h-20",
  // Same height as a NoteField row.
  skeletonNoteRow: "flex flex-col gap-2 py-4",
  skeletonHint: "h-4 w-48",
})
