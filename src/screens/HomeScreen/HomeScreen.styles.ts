import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Home", per section in page order. Key suffixes: CONVENTIONS.md section 2. */
export const styles = defineStyles({
  // Section spacing sits on the sections, not as a gap here, so a hidden section (Signature
  // Cakes after an API error) leaves no empty space.
  root: "flex flex-col pb-12",
  rootDesktop: "lg:pb-20",

  // ── Hero ──────────────────────────────────────────────────────────────────────────────
  hero: "relative h-[640px] w-full overflow-hidden",
  heroDesktop: "lg:h-[780px]",
  heroImage: "object-cover",
  // Centered 1440px stage, so the overlays line up with the design on wide screens.
  heroStage: "relative mx-auto h-full max-w-page",
  // Not in Figma: keeps the white headline readable over the light cake.
  heroShadeBottom:
    "pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/60 to-transparent",
  // Figma "Ellipse 69/70" (desktop). Figma blur 300 ≈ CSS blur(150px); anchored to the right.
  heroShadeTopDesktop:
    "pointer-events-none absolute -top-[67px] -left-[122px] hidden h-[139px] w-[1716px] rounded-full bg-black/90 blur-[150px] lg:block",
  heroShadeHeadlineDesktop:
    "pointer-events-none absolute top-[513px] right-[72px] hidden h-[224px] w-[607px] rounded-full bg-black/90 blur-[150px] lg:block",
  heroHeadline:
    "absolute bottom-10 left-4 w-[300px] text-xl leading-7 font-bold text-primary-foreground uppercase",
  heroHeadlineDesktop:
    "lg:top-[556px] lg:right-[186px] lg:bottom-auto lg:left-auto lg:w-[413px] lg:text-3xl lg:leading-10",

  // ── Signature Cakes ───────────────────────────────────────────────────────────────────
  // The space above and below sits here, so it goes away with the section.
  cakes: "mx-auto my-10 flex w-full max-w-page flex-col gap-6 px-4",
  cakesDesktop: "lg:my-20 lg:px-10",
  cakesHeader: "flex items-center justify-between",
  cakesTitle: "text-[22px] leading-7 font-bold uppercase",
  cakesTitleDesktop: "lg:text-3xl lg:leading-10",
  cakesShopLinkDesktopOnly: "hidden text-primary lg:inline-flex",
  // Mobile: cards scroll sideways and the next card peeks in. Tablet (md): 2×2 grid, no scroll.
  cakesList:
    "-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0",
  cakesListDesktop: "lg:grid-cols-4",
  cakesItem: "w-[288px] shrink-0 snap-start md:w-auto",
  // Not in Figma.
  cakesEmpty: "w-full py-10 text-center text-sm text-foreground/70 md:col-span-2 lg:col-span-4",
  cakesItemDesktop: "lg:w-auto",
  cakesShopButtonMobileOnly: "flex lg:hidden",

  // ── Brand story ("Union made is well made") ───────────────────────────────────────────
  story: "relative h-[480px] w-full overflow-hidden",
  storyDesktop: "lg:h-[660px]",
  storyImage: "object-cover",
  storyStage: "relative mx-auto h-full max-w-page",
  storyContent: "absolute inset-x-4 bottom-6 flex flex-col gap-2 text-primary-foreground",
  storyContentDesktop: "lg:inset-x-auto lg:bottom-12 lg:left-10 lg:w-[628px]",
  storyTitle: "text-xl font-bold uppercase",
  storyTitleDesktop: "lg:text-2xl",
  storyDescription: "text-sm",

  // ── Group Order ───────────────────────────────────────────────────────────────────────
  groupOrder: "mx-auto mt-10 flex w-full max-w-page flex-col gap-8 px-4",
  groupOrderDesktop: "lg:mt-20 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-10",
  groupOrderContent: "flex flex-col gap-6",
  groupOrderContentDesktop: "lg:ml-10 lg:w-[438px] lg:shrink-0",
  groupOrderIntro: "flex flex-col gap-4",
  groupOrderLogo: "h-8 w-[162px]",
  groupOrderText: "flex flex-col gap-4",
  groupOrderTitle: "text-xl font-bold uppercase",
  groupOrderTitleDesktop: "lg:text-3xl lg:leading-8",
  groupOrderDescription: "text-sm text-muted-foreground",
  groupOrderCta: "w-fit",
  groupOrderImageWrapper: "relative aspect-[5/4] w-full",
  groupOrderImageWrapperDesktop: "lg:w-[668px] lg:shrink",
  groupOrderImage: "object-cover",
})
