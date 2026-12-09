import { defineStyles } from "@/lib/utils/defineStyles"

/* Not in Figma: the opening screen. Black, with the Union Bakery logo filling up in white. */
export const styles = defineStyles({
  // Above everything (the navbar and the cart panel are z-50). Seen already this session (the
  // `data-splash="seen"` mark on <html>, set by a script before the first paint): not shown.
  root: "fixed inset-0 z-[100] flex items-center justify-center bg-black transition-opacity duration-500 [html[data-splash=seen]_&]:hidden",
  leaving: "pointer-events-none opacity-0",
  // The logo: 136:48, 240px wide on a phone, 320px from 768px.
  logo: "relative aspect-[136/48] w-60 md:w-80",
  // The faint full logo, and the white copy on top that is revealed from left to right.
  logoBase: "absolute inset-0 size-full opacity-20",
  // The fill starts at the first paint (CSS only, before React is ready). It stops at 85% while
  // waiting; the last 15% runs when the page is ready (keyframes in globals.css).
  logoFill: "absolute inset-0 size-full [clip-path:inset(0_100%_0_0)] motion-reduce:hidden",
  filling: "animate-[splash-fill_1.2s_cubic-bezier(0.22,1,0.36,1)_forwards]",
  finishing: "animate-[splash-finish_0.3s_ease-in_forwards]",
})
