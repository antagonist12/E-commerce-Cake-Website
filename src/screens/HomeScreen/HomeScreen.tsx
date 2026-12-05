import { Suspense, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { connection } from "next/server"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard/ProductCard"
import { Button } from "@/components/ui/button"
import { debugApi } from "@/lib/api/debug" // Debug: fakes a slow/failing API, see debug.ts
import { getApiErrorDetails } from "@/lib/api/errors"
import { getProducts } from "@/lib/api/products/products"
import { withDemoBadge } from "@/lib/mock/demo-labels"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./HomeScreen.styles"

/** How many products "Our Signature Cakes" shows: the first ones, in the order the API sends. */
const SIGNATURE_PRODUCT_COUNT = 4

/**
 * Width of a card image, for next/image `sizes`: a quarter of the page on desktop (same as the
 * Shop grid), 288px in the sideways list on mobile.
 */
const CARD_IMAGE_SIZES = "(min-width: 1440px) 322px, (min-width: 1024px) 25vw, 288px"

/**
 * Home page: the sections from the Figma "Home" frame, top to bottom.
 *
 * Only "Our Signature Cakes" needs API data. It sits in a `<Suspense>` boundary, so the other
 * sections show straight away and the cakes section shows grey placeholder cards until its
 * products are ready.
 */
export function HomeScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <HeroSection />
      <Suspense fallback={<SignatureCakesSkeleton />}>
        <SignatureCakesSection />
      </Suspense>
      <BrandStorySection />
      <GroupOrderSection />
    </div>
  )
}

/** Full-width photo with the headline. One photo for every screen size; only the height changes. */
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

      <div className={styles.heroStage}>
        <div aria-hidden className={styles.heroShadeTopDesktop} />
        <div aria-hidden className={styles.heroShadeHeadlineDesktop} />
        <h1 className={cn(styles.heroHeadline, styles.heroHeadlineDesktop)}>
          Handcrafted delights for every occasion. Made fresh daily.
        </h1>
      </div>
    </section>
  )
}

/**
 * Gets the products on the server, then shows the section. An async server component: the API
 * is never called from the browser.
 *
 * The try/catch is here, outside `getProducts`, on purpose: `getProducts` is cached, and an
 * error thrown inside it is not stored, so the next visit (or TRY AGAIN) asks the API again.
 * On error the section shows only the error popup; after CLOSE it stays empty.
 */
async function SignatureCakesSection() {
  let products: ProductSummary[]

  try {
    // Debug: only does something in `npm run dev` with DEBUG_API set in .env.local (slow, 429,
    // 500). Outside the cached getProducts/getProduct, so it runs on every request.
    await debugApi()
    products = await getProducts()
  } catch (error) {
    // Wait for a real visitor before showing the popup. Without this, an API error during
    // `next build` would be saved into the prebuilt Home page and shown to everyone.
    await connection()
    return <ApiErrorDialog message={getApiErrorDetails(error).message} />
  }

  // Demo badges until the API sends them (see lib/mock/demo-labels.ts). Home shows badges only,
  // no notes, as in the Figma Home frame.
  // Packaging (boxes etc.) is not a cake, so it is kept out of "Our Signature Cakes". Shop still
  // lists it.
  const signatureProducts = products
    .filter((product) => !product.isPackaging)
    .slice(0, SIGNATURE_PRODUCT_COUNT)
    .map(withDemoBadge)
  return <SignatureCakes products={signatureProducts} />
}

type SignatureCakesProps = {
  products: ProductSummary[]
}

/**
 * "Our Signature Cakes": title, product cards and a link to the shop.
 * Mobile: cards scroll sideways and the link is a full-width button below them.
 * Desktop: the link sits next to the title and the cards are in four columns.
 */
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
      {products.map((product) => (
        <li key={product.handle} className={cn(styles.cakesItem, styles.cakesItemDesktop)}>
          <ProductCard product={product} imageSizes={CARD_IMAGE_SIZES} />
        </li>
      ))}
    </SignatureCakesFrame>
  )
}

/** Shown while the products load: the same section with grey boxes instead of the cards. */
function SignatureCakesSkeleton() {
  return (
    <SignatureCakesFrame>
      {Array.from({ length: SIGNATURE_PRODUCT_COUNT }, (_, index) => (
        <li key={index} className={cn(styles.cakesItem, styles.cakesItemDesktop)}>
          <ProductCardSkeleton />
        </li>
      ))}
    </SignatureCakesFrame>
  )
}

type SignatureCakesFrameProps = {
  /** The list items: product cards, or grey boxes while loading. */
  children: ReactNode
}

/** The parts the real section and its skeleton share: title, links and the card list. */
function SignatureCakesFrame({ children }: SignatureCakesFrameProps) {
  return (
    <section className={cn(styles.cakes, styles.cakesDesktop)}>
      <div className={styles.cakesHeader}>
        <h2 className={cn(styles.cakesTitle, styles.cakesTitleDesktop)}>Our Signature Cakes</h2>
        <Button asChild variant="text" size="inline-sm" className={styles.cakesShopLinkDesktopOnly}>
          <Link href="/shop">Shop now</Link>
        </Button>
      </div>

      <ul className={cn(styles.cakesList, styles.cakesListDesktop)}>{children}</ul>

      <Button asChild variant="primary" size="cta" className={styles.cakesShopButtonMobileOnly}>
        <Link href="/shop">Shop now</Link>
      </Button>
    </section>
  )
}

/** Full-width photo with a short brand message in the lower left. */
function BrandStorySection() {
  return (
    <section className={cn(styles.story, styles.storyDesktop)}>
      <Image
        src="/images/home/union-made-banner.jpg"
        alt="A whole cake with piped cream next to a slice on a plate"
        fill
        sizes="100vw"
        className={styles.storyImage}
      />

      <div className={styles.storyStage}>
        <div className={cn(styles.storyContent, styles.storyContentDesktop)}>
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

/** Text with a call-to-action, plus a photo. Stacked on mobile, side by side on desktop. */
function GroupOrderSection() {
  return (
    <section className={cn(styles.groupOrder, styles.groupOrderDesktop)}>
      <div className={cn(styles.groupOrderContent, styles.groupOrderContentDesktop)}>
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

        {/* placeholder link: no Group Order page planned */}
        <Button asChild variant="primary" size="cta" className={styles.groupOrderCta}>
          <Link href="#">Discover more</Link>
        </Button>
      </div>

      <div className={cn(styles.groupOrderImageWrapper, styles.groupOrderImageWrapperDesktop)}>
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
