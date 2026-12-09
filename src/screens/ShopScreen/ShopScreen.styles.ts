import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Shop". Key suffixes: CONVENTIONS.md section 2. */
export const styles = defineStyles({
  // A gap (not margins), so a hidden grid (API error) leaves no empty space.
  root: "mx-auto flex w-full max-w-page flex-col gap-8 px-4 pt-8 pb-12",
  rootDesktop: "lg:gap-10 lg:px-10 lg:pt-15 lg:pb-20",

  // Header
  header: "flex flex-col gap-1",
  title: "font-display text-[28px] leading-[1.15] font-normal",
  titleDesktop: "lg:text-4xl lg:leading-[1.15]",
  priceNote: "font-note text-sm text-foreground/70 italic",
  priceNoteDesktop: "lg:text-lg lg:leading-6",

  // Sort and search (not in Figma)
  gridSection: "flex flex-col gap-4",
  // Sort first, then the search field (it takes the rest of the row); stacked on a phone.
  toolbar: "flex flex-col gap-3 sm:flex-row sm:items-center",
  search: "relative w-full sm:max-w-2xl sm:flex-1",
  searchIcon: "pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-primary",
  searchInput:
    "h-11 w-full rounded-full border border-option-border bg-transparent pr-10 pl-10 text-sm font-semibold text-foreground transition-all duration-200 outline-none placeholder:font-normal placeholder:text-foreground/65 hover:border-primary hover:shadow-card focus-visible:border-primary focus-visible:shadow-card",
  searchClear:
    "absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-foreground",
  searchClearIcon: "size-4",
  noMatch: "flex flex-col items-center gap-2 py-16 text-center text-sm text-foreground/70",
  // Same size as the menu (`box` select trigger), so the page does not move when it appears.
  sortSkeleton: "h-11 w-full rounded-full sm:w-56",
  searchSkeleton: "h-11 w-full rounded-full sm:max-w-2xl sm:flex-1",

  // Product grid: 1 column on a phone, 2 from 640px, 3 on md, 4 on desktop
  grid: "grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-3 md:gap-x-5 md:gap-y-8",
  gridDesktop: "lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10",
  // Not in Figma.
  empty: "py-16 text-center text-sm text-foreground/70",
})
