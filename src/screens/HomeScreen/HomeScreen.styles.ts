import { defineStyles } from "@/lib/utils/defineStyles"

/*
 * Home page styles, grouped per section (top to bottom, same order as HomeScreen.tsx).
 *
 * - Keys without a suffix are the mobile (base) styles.
 * - Keys ending in "Desktop" hold the `lg:` overrides (1024px and up). The screen joins them
 *   with cn(base, desktop).
 * - Keys ending in "MobileOnly" / "DesktopOnly" are elements shown on one screen size only.
 *
 * Figma frames: mobile 360 wide, desktop 1440 wide. Values are kept in px to compare easily.
 */
export const styles = defineStyles({
  // Figma: 40px between sections on mobile, 80px on desktop. The space between sections is set
  // on the sections themselves (Signature Cakes and Group Order), not as a gap here, so a section
  // that is not shown (Signature Cakes after an API error) leaves no empty space behind.
  // Space before the footer: 48px mobile, 80px desktop.
  root: "flex flex-col pb-12",
  rootDesktop: "lg:pb-20",

  // ── Hero ──────────────────────────────────────────────────────────────────────────────
  // Figma: 360 x 640 (mobile), 1440 x 780 (desktop).
  hero: "relative h-[640px] w-full overflow-hidden",
  heroDesktop: "lg:h-[780px]",
  // object-cover keeps the photo filling the box. Centered (the default), the cake slice stays
  // in view on mobile too, so no object-position is needed.
  heroImage: "object-cover",
  // A 1440px-wide stage, centered, so the overlays line up with the design on wide screens.
  heroStage: "relative mx-auto h-full max-w-page",
  // All sizes: soft dark fade at the bottom so the white headline stays readable over the
  // light cake (not in Figma; added at Adit's request).
  heroShadeBottom:
    "pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/60 to-transparent",
  // Figma "Ellipse 70" and "Ellipse 69": blurred black shapes behind the white text, desktop
  // only. Figma blur 300 is roughly CSS blur(150px). The headline ellipse is anchored to the
  // right edge (Figma left 761 in a 1440 frame = 72px from the right).
  heroShadeTopDesktop:
    "pointer-events-none absolute -top-[67px] -left-[122px] hidden h-[139px] w-[1716px] rounded-full bg-black/90 blur-[150px] lg:block",
  heroShadeHeadlineDesktop:
    "pointer-events-none absolute top-[513px] right-[72px] hidden h-[224px] w-[607px] rounded-full bg-black/90 blur-[150px] lg:block",
  // Mobile: left 16, 40px from the bottom, 300 wide, 20/28.
  heroHeadline:
    "absolute bottom-10 left-4 w-[300px] text-xl leading-7 font-bold text-primary-foreground uppercase",
  // Desktop: top 556, 186px from the right (Figma left 841 in 1440), 413 wide, 30/40.
  heroHeadlineDesktop:
    "lg:top-[556px] lg:right-[186px] lg:bottom-auto lg:left-auto lg:w-[413px] lg:text-3xl lg:leading-10",

  // ── Signature Cakes ───────────────────────────────────────────────────────────────────
  // Figma: padding 0 16px (mobile) / 0 40px (desktop), gap 24px between the parts.
  // my-10 / lg:my-20: the 40px / 80px space above (after the hero) and below (before the brand
  // story). It sits on this section so it disappears with it when the section is not shown.
  cakes: "mx-auto my-10 flex w-full max-w-page flex-col gap-6 px-4",
  cakesDesktop: "lg:my-20 lg:px-10",
  cakesHeader: "flex items-center justify-between",
  // Figma: 22/28 (mobile), 30/40 (desktop).
  cakesTitle: "text-[22px] leading-7 font-bold uppercase",
  cakesTitleDesktop: "lg:text-3xl lg:leading-10",
  // Desktop: green text link next to the title (Button variant "text", size "inline-sm").
  cakesShopLinkDesktopOnly: "hidden text-primary lg:inline-flex",
  // Mobile: cards scroll sideways (288px wide, gap 8px, the next card peeks in).
  cakesList:
    "-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-2 overflow-x-auto px-4",
  // Desktop: three equal columns, gap 24px.
  cakesListDesktop: "lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0",
  cakesItem: "w-[288px] shrink-0 snap-start",
  // Not in Figma: shown in the list spot when there are no cakes.
  cakesEmpty: "w-full py-10 text-center text-sm text-foreground/70 lg:col-span-4",
  cakesItemDesktop: "lg:w-auto",
  // Mobile: full-width "Shop now" button under the cards (Figma 40px tall, padding 10px 16px;
  // Button primary, cta).
  cakesShopButtonMobileOnly: "flex lg:hidden",

  // ── Brand story ("Union made is well made") ───────────────────────────────────────────
  // Figma: full-width image, 360 x 480 (mobile) / 1440 x 660 (desktop).
  story: "relative h-[480px] w-full overflow-hidden",
  storyDesktop: "lg:h-[660px]",
  storyImage: "object-cover",
  storyStage: "relative mx-auto h-full max-w-page",
  // Mobile: text 16px from the sides, 24px from the bottom, gap 8px.
  storyContent: "absolute inset-x-4 bottom-6 flex flex-col gap-2 text-primary-foreground",
  // Desktop: 628px wide, left 40, bottom 48.
  storyContentDesktop: "lg:inset-x-auto lg:bottom-12 lg:left-10 lg:w-[628px]",
  storyTitle: "text-xl font-bold uppercase",
  storyTitleDesktop: "lg:text-2xl",
  storyDescription: "text-sm",

  // ── Group Order ───────────────────────────────────────────────────────────────────────
  // Mobile: text on top, photo below (Figma gap 32px), padding 0 16px, 40px below the brand story.
  groupOrder: "mx-auto mt-10 flex w-full max-w-page flex-col gap-8 px-4",
  // Desktop: text left, photo right, padding 0 40px, 80px below the brand story.
  groupOrderDesktop: "lg:mt-20 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-10",
  groupOrderContent: "flex flex-col gap-6",
  // Figma desktop: text block 438px wide, 80px from the page edge.
  groupOrderContentDesktop: "lg:ml-10 lg:w-[438px] lg:shrink-0",
  groupOrderIntro: "flex flex-col gap-4",
  groupOrderLogo: "h-8 w-[162px]",
  groupOrderText: "flex flex-col gap-4",
  groupOrderTitle: "text-xl font-bold uppercase",
  groupOrderTitleDesktop: "lg:text-3xl lg:leading-8",
  groupOrderDescription: "text-sm text-muted-foreground",
  // Button primary, cta (40px tall).
  groupOrderCta: "w-fit",
  // Figma: 328 x 262 on mobile (full width), 668 x 534 on desktop. Same 5:4 ratio.
  groupOrderImageWrapper: "relative aspect-[5/4] w-full",
  groupOrderImageWrapperDesktop: "lg:w-[668px] lg:shrink",
  groupOrderImage: "object-cover",
})
