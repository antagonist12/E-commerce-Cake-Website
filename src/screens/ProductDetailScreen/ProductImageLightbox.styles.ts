import { defineStyles } from "@/lib/utils/defineStyles"

/* Product image lightbox (not in Figma), see DESIGN.md "Product detail". */
export const styles = defineStyles({
  // The photo column: the square photo, then the thumbnails (only with more than one image).
  // self-start: keeps the photo square instead of stretching to the info column's height. The top
  // space is the same as the info column's, so the photo lines up with its first item.
  gallery: "flex w-full flex-col gap-3 self-start lg:mt-16",
  mainFrame: "relative aspect-square w-full overflow-hidden rounded-2xl",
  // The row of photos you swipe: one at a time (snap), no scrollbar, and a sideways swipe at the
  // end does not drag the page back. Vertical swipes still scroll the page.
  track:
    "flex size-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain",
  slide: "relative size-full shrink-0 snap-center snap-always",
  // One row; a long list scrolls sideways.
  thumbs: "flex [scrollbar-width:none] gap-2 overflow-x-auto px-px pb-1",
  thumbItem: "shrink-0",
  thumb:
    "relative block size-16 cursor-pointer overflow-hidden rounded-xl outline-2 -outline-offset-2 outline-transparent transition-[opacity,outline-color] duration-200 not-aria-pressed:opacity-60 not-aria-pressed:hover:opacity-100 focus-visible:outline-ring aria-pressed:outline-option-border-selected lg:size-20",
  thumbImage: "object-cover",

  // The page photo is the button; zoom-in cursor is the only hint.
  trigger:
    "absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  triggerImage: "object-cover",

  overlay:
    "bg-black/90 supports-backdrop-filter:backdrop-blur-none motion-safe:duration-300 motion-reduce:animate-none",
  // Full screen, transparent: the overlay gives the dark backdrop. Opening has no animation of its
  // own (the photo grows out of the thumbnail, see lightboxMorph.ts); closing fades.
  content:
    "inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col rounded-none bg-transparent p-0 text-white ring-0 motion-safe:duration-200 sm:max-w-none data-open:animate-none motion-reduce:data-closed:animate-none",
  // Empty space around the photo closes the lightbox, like a click on the backdrop.
  stage: "relative flex min-h-0 flex-1 items-center justify-center px-4 pt-16 pb-20",
  // Sized to the photo's own ratio (see `getFrameStyle`), so nothing around it is "photo".
  frame: "relative touch-none overflow-hidden select-none",
  frameIdle: "cursor-zoom-in",
  frameZoomed: "cursor-zoom-out",
  zoomLayer: "absolute inset-0 origin-center",
  // Smooth zoom/pan, except while a finger drags or pinches (it must follow at once).
  zoomLayerAnimated:
    "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out",
  image: "object-contain",

  // Close button and arrows fade in with the photo.
  close:
    "absolute top-4 right-4 z-10 text-white hover:bg-white/10 hover:text-white motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in",
  closeIcon: "size-6",
  bottomBar:
    "absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-6 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in",
  arrow:
    "text-white hover:bg-white/10 hover:text-white disabled:text-white/30 disabled:opacity-100",
  arrowIcon: "size-6",
  counter: "min-w-12 text-center text-sm font-medium tabular-nums",
})
