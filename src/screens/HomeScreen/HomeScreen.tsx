import { Suspense, type CSSProperties, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { connection } from "next/server"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { ArrowSlide } from "@/components/ArrowSlide/ArrowSlide"
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard/ProductCard"
import { RevealFallback } from "@/components/RevealFallback/RevealFallback"
import { SplashScreen } from "@/components/SplashScreen/SplashScreen"
import { Button } from "@/components/ui/button"
import { debugApi } from "@/lib/api/debug" // Debug: fakes a slow/failing API, see debug.ts
import { getApiErrorDetails } from "@/lib/api/errors"
import { getProducts } from "@/lib/api/products/products"
import { withDemoBadge } from "@/lib/mock/demo-labels"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./HomeScreen.styles"

/** The first products in the API's order. */
const SIGNATURE_PRODUCT_COUNT = 4

/** next/image `sizes`: 1/4 of the page on desktop, 1/2 on tablet, 288px on mobile. */
const CARD_IMAGE_SIZES =
  "(min-width: 1440px) 322px, (min-width: 1024px) 25vw, (min-width: 768px) 50vw, 288px"

/** Only "Our Signature Cakes" waits for the API; the rest shows at once. */
export function HomeScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <SplashScreen />
      <RevealFallback />
      <HeroSection />
      <Suspense fallback={<SignatureCakesSkeleton />}>
        <SignatureCakesSection />
      </Suspense>
      <BrandStorySection />
      <GroupOrderSection />
    </div>
  )
}

function HeroSection() {
  return (
    <section className={cn(styles.hero, styles.heroDesktop)}>
      <Image
        src="/images/home/hero-banner.jpg"
        alt="A slice of pandan layer cake in front of a Union Bakery cake box"
        fill
        priority
        sizes="100vw"
        className={styles.heroImage}
      />

      <div aria-hidden className={styles.heroShadeBottom} />
      <div aria-hidden className={styles.heroShadeTopMobile} />

      <div className={styles.heroStage}>
        <div aria-hidden className={styles.heroShadeTopDesktop} />
        <h1 className={cn(styles.heroHeadline, styles.heroHeadlineDesktop)}>
          {/* One sentence per line, each entering a little after the other. */}
          <span className={styles.heroHeadlineLine} style={{ animationDelay: "250ms" }}>
            Handcrafted delights for every occasion.
          </span>{" "}
          <span className={styles.heroHeadlineLine} style={{ animationDelay: "650ms" }}>
            Made fresh daily.
          </span>
        </h1>

        <div aria-hidden className={styles.scrollHint}>
          <span className={styles.scrollHintTrack}>
            <span className={styles.scrollHintBar} />
          </span>
          <span className={cn(styles.scrollHintWords, styles.scrollHintText)}>Scroll for more</span>
          <span className={styles.scrollHintTrack}>
            {/* Half a turn later than the first one. */}
            <span className={styles.scrollHintBar} style={{ animationDelay: "1.6s" }} />
          </span>
        </div>
      </div>
    </section>
  )
}

/** try/catch outside the cached `getProducts`: errors are not cached, TRY AGAIN refetches. */
async function SignatureCakesSection() {
  let products: ProductSummary[]

  try {
    // Debug (dev only, DEBUG_API): outside the cache, so it runs on every request.
    await debugApi()
    products = await getProducts()
  } catch (error) {
    // Wait for a real request, so a build-time API error is never baked into the page.
    await connection()
    return <ApiErrorDialog message={getApiErrorDetails(error).message} />
  }

  // Demo badges only (no notes), as in Figma Home. Packaging is not a cake: Shop only.
  const signatureProducts = products
    .filter((product) => !product.isPackaging)
    .slice(0, SIGNATURE_PRODUCT_COUNT)
    .map(withDemoBadge)
  return <SignatureCakes products={signatureProducts} />
}

type SignatureCakesProps = {
  products: ProductSummary[]
}

function SignatureCakes({ products }: SignatureCakesProps) {
  if (products.length === 0) {
    return (
      <SignatureCakesFrame>
        {/* Not in Figma: the API sent no cakes. */}
        <li className={styles.cakesEmpty}>No cakes available right now. Please check back soon.</li>
      </SignatureCakesFrame>
    )
  }

  return (
    <SignatureCakesFrame>
      {products.map((product, index) => (
        <li
          key={product.handle}
          className={cn(styles.cakesItem, styles.cakesItemDesktop, styles.revealFromMd)}
          style={getRevealIndexStyle(index)}
        >
          <ProductCard product={product} imageSizes={CARD_IMAGE_SIZES} enterIndex={index} />
        </li>
      ))}
    </SignatureCakesFrame>
  )
}

/** Place in the row: the scroll reveal starts a little later for each card. */
function getRevealIndexStyle(index: number) {
  return { "--reveal-index": index } as CSSProperties
}

function SignatureCakesSkeleton() {
  return (
    <SignatureCakesFrame>
      {Array.from({ length: SIGNATURE_PRODUCT_COUNT }, (_, index) => (
        <li
          key={index}
          className={cn(styles.cakesItem, styles.cakesItemDesktop, styles.revealFromMd)}
          style={getRevealIndexStyle(index)}
        >
          <ProductCardSkeleton />
        </li>
      ))}
    </SignatureCakesFrame>
  )
}

type SignatureCakesFrameProps = {
  children: ReactNode
}

/** Shared by the section and its skeleton. */
function SignatureCakesFrame({ children }: SignatureCakesFrameProps) {
  return (
    <section className={cn(styles.cakes, styles.cakesDesktop)}>
      <div className={cn(styles.cakesHeader, styles.reveal)}>
        <h2 className={cn(styles.cakesTitle, styles.cakesTitleDesktop)}>Our Signature Cakes</h2>
        <Button asChild variant="text" size="inline-sm" className={styles.cakesShopLinkDesktopOnly}>
          <Link href="/shop">
            Shop now
            <ArrowSlide />
          </Link>
        </Button>
      </div>

      <ul className={cn(styles.cakesList, styles.cakesListDesktop, styles.revealBelowMd)}>
        {children}
      </ul>

      <Button asChild variant="primary" size="cta" className={styles.cakesShopButtonMobileOnly}>
        <Link href="/shop">
          Shop now
          <ArrowSlide />
        </Link>
      </Button>
    </section>
  )
}

function BrandStorySection() {
  return (
    <section className={cn(styles.story, styles.storyDesktop)}>
      {/* Taller than the section; scrolling moves it a little (parallax, see globals.css). */}
      <div className={cn(styles.storyImageFrame, "parallax")}>
        <Image
          src="/images/home/union-made-banner.jpg"
          alt="A whole cake with piped cream next to a slice on a plate"
          fill
          sizes="100vw"
          className={styles.storyImage}
        />
      </div>

      <div aria-hidden className={styles.storyShade} />

      <div className={styles.storyStage}>
        <div className={cn(styles.storyContent, styles.storyContentDesktop, styles.reveal)}>
          <h2 className={cn(styles.storyTitle, styles.storyTitleDesktop)}>
            Union made is well made
          </h2>
          <p className={styles.storyDescription}>
            Our cakes are crafted with premium ingredients to guarantee quality in every bite.
          </p>
        </div>
      </div>
    </section>
  )
}

function GroupOrderSection() {
  return (
    <section className={cn(styles.groupOrder, styles.groupOrderDesktop)}>
      <div className={cn(styles.groupOrderContent, styles.groupOrderContentDesktop, styles.reveal)}>
        <div className={styles.groupOrderIntro}>
          <Image
            src="/images/home/logo-union-wordmark-green.svg"
            alt="Union Bakery"
            width={162}
            height={32}
            className={styles.groupOrderLogo}
          />
          <div className={styles.groupOrderText}>
            <h2 className={cn(styles.groupOrderTitle, styles.groupOrderTitleDesktop)}>
              Group Order
            </h2>
            <p className={styles.groupOrderDescription}>
              Whether you&apos;re treating clients or celebrating a company milestone, our cakes are
              sure to impress. We offer a variety of sizes to suit any occasion.
            </p>
          </div>
        </div>

        {/* The Group Order page is a "Coming soon" page for now. */}
        <Button asChild variant="primary" size="cta" className={styles.groupOrderCta}>
          <Link href="/group-order">Discover more</Link>
        </Button>
      </div>

      <div
        className={cn(
          styles.groupOrderImageWrapper,
          styles.groupOrderImageWrapperDesktop,
          styles.reveal
        )}
      >
        <Image
          src="/images/home/group-order.jpg"
          alt="A pistachio raspberry tart with a slice on a plate"
          fill
          sizes="(min-width: 1024px) 668px, 100vw"
          className={styles.groupOrderImage}
        />
      </div>
    </section>
  )
}
