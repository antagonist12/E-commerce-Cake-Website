import { cva } from "class-variance-authority"

import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Figma "Product Detail": desktop frame 1440 (node 80:10524), mobile frame 360 (node 121:2142).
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
  imageWrapper: "relative aspect-square w-full self-start",
  image: "object-cover",
  // Mobile: 24px below the photo, 16px from the sides. Desktop: 64px from the top.
  details: "flex flex-col px-4 pt-6",
  detailsDesktop: "lg:px-0 lg:pt-16",

  // ── Title, price, description ─────────────────────────────────────────────────────────
  // Figma: badge with a notch cut into its right end, 12/12 medium, padding 6px 8px.
  badge:
    "self-start bg-primary py-1.5 pr-4 pl-2 text-xs leading-3 font-medium text-primary-foreground uppercase [clip-path:polygon(0_0,100%_0,calc(100%-8px)_50%,100%_100%,0_100%)]",
  titleRow: "mt-6 flex items-baseline justify-between gap-4",
  titleRowDesktop: "lg:mt-8",
  // Mobile 22/28, desktop 24/32 (Montserrat bold, uppercase).
  title: "text-[22px] leading-7 font-bold uppercase",
  titleDesktop: "lg:text-2xl lg:leading-8",
  // Mobile 24, desktop 30/32 (Rozha One).
  price: "shrink-0 font-display text-2xl text-price",
  priceDesktop: "lg:text-3xl lg:leading-8",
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
  // Mobile: 2 columns. Desktop: 4 columns. Gap 16px.
  sizeOptions: "mt-2 grid grid-cols-2 gap-4",
  sizeOptionsDesktop: "lg:mt-3 lg:grid-cols-4",
  // Figma: 80px tall, padding 16px 24px (8px on the sides here so "SLICE" fits at 1024).
  // Default 1px dashed, selected 2px solid army green.
  sizeOption: cva(
    "flex h-20 cursor-pointer flex-col items-center justify-center px-2 py-4 transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    {
      variants: {
        selected: {
          true: "border-2 border-option-border-selected",
          false: "border border-dashed border-option-border hover:border-option-border-selected",
        },
      },
    }
  ),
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
  quantityControls: "flex items-center gap-4",
  // Figma: 32px circles. Army green when active, faded when it can't go lower.
  quantityButton:
    "flex size-8 cursor-pointer items-center justify-center rounded-full border border-primary text-primary transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:border-foreground/30 disabled:text-foreground/30 disabled:hover:opacity-100",
  quantityIcon: "size-5 stroke-[1.5]",
  quantityValue: "w-6 text-center font-display text-xl",
  // Figma button: Montserrat bold 14/20 uppercase, padding 14px 24px, 48px tall.
  addToCartButton:
    "h-12 shrink-0 cursor-pointer bg-primary px-6 text-sm font-bold text-primary-foreground uppercase transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary",
})
