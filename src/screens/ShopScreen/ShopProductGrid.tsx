"use client"

import { useState, type ReactNode } from "react"

import {
  ArrowDownAZIcon,
  ArrowDownWideNarrowIcon,
  ArrowDownZAIcon,
  ArrowUpNarrowWideIcon,
} from "lucide-react"

import { ProductCard } from "@/components/ProductCard/ProductCard"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ProductSummary } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { styles } from "./ShopScreen.styles"

const SORT_OPTIONS = [
  { id: "price-desc", label: "Price: High to low", Icon: ArrowDownWideNarrowIcon },
  { id: "price-asc", label: "Price: Low to high", Icon: ArrowUpNarrowWideIcon },
  { id: "name-asc", label: "Name: A to Z", Icon: ArrowDownAZIcon },
  { id: "name-desc", label: "Name: Z to A", Icon: ArrowDownZAIcon },
] as const

type SortId = (typeof SORT_OPTIONS)[number]["id"]

/** Highest price first, as the Shop opens. */
const DEFAULT_SORT: SortId = "price-desc"

type ShopProductGridProps = {
  products: ProductSummary[]
  /** next/image `sizes` for the cards. */
  imageSizes: string
}

/**
 * The Shop's cards with a sort menu on the right. Sorting happens here, in the browser, on the
 * list that is already loaded: no request. Equal prices keep A to Z.
 */
export function ShopProductGrid({ products, imageSizes }: ShopProductGridProps) {
  const [sort, setSort] = useState<SortId>(DEFAULT_SORT)
  const sorted = sortProducts(products, sort)

  return (
    <ShopGridFrame
      toolbar={
        <Select value={sort} onValueChange={(value) => setSort(value as SortId)}>
          <SelectTrigger variant="box" aria-label="Sort cakes">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end" variant="menu">
            {SORT_OPTIONS.map(({ id, label, Icon }) => (
              <SelectItem key={id} value={id} variant="menu">
                <Icon aria-hidden />
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    >
      {/* A new key per sort: the cards fade in again, one after another. */}
      <ul key={sort} className={cn(styles.grid, styles.gridDesktop)}>
        {sorted.map((product, index) => (
          <li key={product.handle}>
            <ProductCard
              product={product}
              compactOnMobile
              imageSizes={imageSizes}
              enterIndex={index}
            />
          </li>
        ))}
      </ul>
    </ShopGridFrame>
  )
}

type ShopGridFrameProps = {
  /** The sort menu; the skeleton passes a grey block of the same size. */
  toolbar: ReactNode
  children: ReactNode
}

/** Shared by the grid and its skeleton, so nothing moves when the products arrive. */
export function ShopGridFrame({ toolbar, children }: ShopGridFrameProps) {
  return (
    <section aria-labelledby="shop-products-title" className={styles.gridSection}>
      {/* Screen readers only: keeps the heading order h1 → h2 → h3. */}
      <h2 id="shop-products-title" className="sr-only">
        All cakes
      </h2>
      <div className={styles.toolbar}>{toolbar}</div>
      {children}
    </section>
  )
}

function sortProducts(products: ProductSummary[], sort: SortId) {
  const byName = (a: ProductSummary, b: ProductSummary) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })

  return [...products].sort((a, b) => {
    switch (sort) {
      case "price-desc":
        return b.price - a.price || byName(a, b)
      case "price-asc":
        return a.price - b.price || byName(a, b)
      case "name-asc":
        return byName(a, b)
      case "name-desc":
        return byName(b, a)
    }
  })
}
