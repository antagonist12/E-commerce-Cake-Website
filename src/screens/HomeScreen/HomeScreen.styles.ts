import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Home", per section in page order. Key suffixes: CONVENTIONS.md section 2. */
export const styles = defineStyles({
  // Section spacing sits on the sections, so a hidden section leaves no gap.
  root: "flex flex-col pb-12",
  rootDesktop: "lg:pb-20",

  // Hero
  hero: "relative h-[640px] w-full overflow-hidden",
  heroDesktop: "lg:h-[780px]",
  // Slow endless zoom (10 s each way).
  heroImage: "object-cover motion-safe:animate-hero-zoom",
  // Centered 1440px stage, so overlays line up on wide screens.
  heroStage: "relative mx-auto h-full max-w-page",
  // Not in Figma: keeps the white headline readable.
  heroShadeBottom:
    "pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/90 via-black/60 via-40% to-transparent",
  // Not in Figma: keeps the logo and CART readable on small screens.
  heroShadeTopMobile:
    "pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/50 to-transparent lg:hidden",
  // Figma "Ellipse 69/70" (desktop). Figma blur 300 ≈ CSS blur(150px); anchored to the right.
  heroShadeTopDesktop:
    "pointer-events-none absolute -top-[67px] -left-[122px] hidden h-[139px] w-[1716px] rounded-full bg-black/90 blur-[150px] lg:block",
  heroHeadline:
    "absolute bottom-16 left-4 w-[calc(100%-2rem)] font-display text-[32px] leading-[1.1] font-normal text-primary-foreground [text-shadow:0_2px_16px_rgb(0_0_0/0.55)]",
  // Sentences fade in one after the other (delays inline); paused while the splash shows
  heroHeadlineLine:
    "block motion-safe:animate-in motion-safe:duration-700 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-3 md:whitespace-nowrap [html[data-splash=active]_&]:[animation-play-state:paused]",
  heroHeadlineDesktop:
    "md:bottom-12 md:left-10 md:w-auto md:text-[clamp(2rem,4.4vw,3.5rem)] lg:bottom-16",

  // Not in Figma: "Scroll for more" between two lines, bottom right. md and up; fades on scroll.
  scrollHint:
    "scroll-hint pointer-events-none absolute right-6 bottom-8 hidden flex-col items-center gap-3 text-primary-foreground md:flex lg:right-10",
  scrollHintText:
    "text-[11px] font-semibold tracking-[0.2em] uppercase [text-shadow:0_1px_8px_rgb(0_0_0/0.5)] [writing-mode:vertical-rl]",
  // Two 80px lines; a light stretch runs down the first, then the second.
  scrollHintTrack:
    "relative block h-20 w-px overflow-hidden bg-primary-foreground/30 motion-reduce:bg-primary-foreground/60",
  scrollHintWords: "block h-36",
  scrollHintBar:
    "absolute inset-x-0 top-0 block h-24 bg-linear-to-b from-transparent to-primary-foreground motion-safe:animate-scroll-line motion-reduce:hidden",

  // Scroll reveal classes (globals.css)
  reveal: "reveal",
  revealFromMd: "reveal-md",
  revealBelowMd: "reveal-sm",

  // Signature Cakes: spacing sits here so it goes with the section
  cakes: "mx-auto my-10 flex w-full max-w-page flex-col gap-6 px-4",
  cakesDesktop: "lg:my-20 lg:px-10",
  cakesHeader: "flex items-center justify-between",
  cakesTitle: "font-display text-[28px] leading-[1.15] font-normal",
  cakesTitleDesktop: "lg:text-4xl lg:leading-[1.15]",
  cakesShopLinkDesktopOnly: "hidden text-primary lg:inline-flex",
  // Mobile: cards scroll sideways; md: 2x2 grid. Padding keeps shadows from being clipped.
  cakesList:
    "-mx-4 -mt-2 -mb-2 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-2 pb-4 md:mx-0 md:mt-0 md:mb-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pt-0 md:pb-0",
  cakesListDesktop: "lg:grid-cols-4",
  cakesItem: "w-[288px] shrink-0 snap-start md:w-auto",
  // Not in Figma.
  cakesEmpty: "w-full py-10 text-center text-sm text-foreground/70 md:col-span-2 lg:col-span-4",
  cakesItemDesktop: "lg:w-auto",
  cakesShopButtonMobileOnly: "flex lg:hidden",

  // Brand story: overflow-clip, not hidden (hidden would break the reveal and parallax)
  story: "relative h-[480px] w-full overflow-clip",
  storyDesktop: "lg:h-[660px]",
  // 10% taller above and below, so the parallax never shows an edge.
  storyImageFrame: "absolute inset-x-0 -top-[10%] h-[120%]",
  // Same zoom as the hero; the parallax moves the frame.
  storyImage: "object-cover motion-safe:animate-hero-zoom",
  // Not in Figma: keeps the white text readable on the light photo (AA).
  storyShade:
    "pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/60 via-black/30 to-transparent",
  storyStage: "relative mx-auto h-full max-w-page",
  storyContent: "absolute inset-x-4 bottom-6 flex flex-col gap-2 text-primary-foreground",
  storyContentDesktop: "lg:inset-x-auto lg:bottom-12 lg:left-10 lg:w-[628px]",
  storyTitle: "font-display text-[28px] leading-[1.15] font-normal",
  storyTitleDesktop: "lg:text-4xl lg:leading-[1.15]",
  storyDescription: "text-sm",

  // Group Order
  groupOrder: "mx-auto mt-10 flex w-full max-w-page flex-col gap-8 px-4",
  groupOrderDesktop: "lg:mt-20 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-10",
  groupOrderContent: "flex flex-col gap-6",
  groupOrderContentDesktop: "lg:ml-10 lg:w-[438px] lg:shrink-0",
  groupOrderIntro: "flex flex-col gap-4",
  groupOrderLogo: "h-8 w-[162px]",
  groupOrderText: "flex flex-col gap-4",
  groupOrderTitle: "font-display text-[28px] leading-[1.15] font-normal",
  groupOrderTitleDesktop: "lg:text-4xl lg:leading-[1.15]",
  groupOrderDescription: "text-sm text-muted-foreground",
  groupOrderCta: "w-fit",
  groupOrderImageWrapper: "relative aspect-[5/4] w-full overflow-hidden rounded-2xl",
  groupOrderImageWrapperDesktop: "lg:w-[668px] lg:shrink",
  groupOrderImage: "object-cover",
})
