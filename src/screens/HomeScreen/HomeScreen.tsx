import Image from "next/image"
import Link from "next/link"

import { ProductCard, type ProductCardProps } from "@/components/ProductCard/ProductCard"
import { cn } from "@/lib/utils"

import { styles } from "./HomeScreen.styles"

/**
 * PLACEHOLDER products: one default image and obviously fake text.
 * The API phase (PLAN phase 6) replaces this with products from the API (GET /all-products).
 */
const PLACEHOLDER_PRODUCTS: ProductCardProps[] = [
  {
    name: "Placeholder Cake 1",
    price: "000",
    badge: "Badge",
    imageUrl: "/images/home/product-placeholder.jpg",
    imageAlt: "Placeholder product image",
    href: "/products/placeholder-cake-1",
  },
  {
    name: "Placeholder Cake 2",
    price: "000",
    badge: "Badge",
    imageUrl: "/images/home/product-placeholder.jpg",
    imageAlt: "Placeholder product image",
    href: "/products/placeholder-cake-2",
  },
  {
    name: "Placeholder Cake 3",
    price: "000",
    imageUrl: "/images/home/product-placeholder.jpg",
    imageAlt: "Placeholder product image",
    href: "/products/placeholder-cake-3",
  },
]

/** Home page: the sections from the Figma "Home" frame, top to bottom. */
export function HomeScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <HeroSection />
      <SignatureCakesSection products={PLACEHOLDER_PRODUCTS} />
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

type SignatureCakesSectionProps = {
  products: ProductCardProps[]
}

/**
 * "Our Signature Cakes": title, product cards and a link to the shop.
 * Mobile: cards scroll sideways and the link is a full-width button below them.
 * Desktop: the link sits next to the title and the cards are in three columns.
 */
function SignatureCakesSection({ products }: SignatureCakesSectionProps) {
  return (
    <section className={cn(styles.cakes, styles.cakesDesktop)}>
      <div className={styles.cakesHeader}>
        <h2 className={cn(styles.cakesTitle, styles.cakesTitleDesktop)}>Our Signature Cakes</h2>
        <Link href="/shop" className={styles.cakesShopLinkDesktopOnly}>
          Shop now
        </Link>
      </div>

      <ul className={cn(styles.cakesList, styles.cakesListDesktop)}>
        {products.map((product) => (
          <li key={product.name} className={cn(styles.cakesItem, styles.cakesItemDesktop)}>
            <ProductCard {...product} imageSizes="(min-width: 1024px) 33vw, 288px" />
          </li>
        ))}
      </ul>

      <Link href="/shop" className={styles.cakesShopButtonMobileOnly}>
        Shop now
      </Link>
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
        <Link href="#" className={styles.groupOrderCta}>
          Discover more
        </Link>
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
