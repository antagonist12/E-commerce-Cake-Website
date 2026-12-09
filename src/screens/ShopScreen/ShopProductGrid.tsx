"use client"

import { useState, type ReactNode } from "react"

import {
  ArrowDownAZIcon,
  ArrowDownWideNarrowIcon,
  ArrowDownZAIcon,
  ArrowUpNarrowWideIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"

import { ProductCard } from "@/components/ProductCard/ProductCard"
import { Button } from "@/components/ui/button"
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
import { filterByPrice } from "./ShopScreen.utils"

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
 * The Shop's cards with a sort menu and a search field. Both work in the browser on the loaded
 * list (no request). Equal prices keep A to Z.
 */
export function ShopProductGrid({ products, imageSizes }: ShopProductGridProps) {
  const [sort, setSort] = useState<SortId>(DEFAULT_SORT)
  const [query, setQuery] = useState("")
  // Strings, not numbers: an empty box means "no limit".
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")

  // Order: filter by name, then by price, then sort what is left.
  const filtered = filterByPrice(filterProducts(products, query), minPrice, maxPrice)
  const shown = sortProducts(filtered, sort)

  // One button resets every filter (search and both prices).
  function clearFilters() {
    setQuery("")
    setMinPrice("")
    setMaxPrice("")
  }

  return (
    <ShopGridFrame
      toolbar={
        <>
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
          {/* Min and max price, in thousands: the same number the cards show. */}
          <div role="group" aria-label="Price range" className={styles.priceRange}>
            <PriceField label="Min price" value={minPrice} onChange={setMinPrice} />
            <span aria-hidden>–</span>
            <PriceField label="Max price" value={maxPrice} onChange={setMaxPrice} />
          </div>
          <SearchField value={query} onChange={setQuery} />
        </>
      }
    >
      {/* A new key per sort: the cards fade in again, one after another. */}
      {shown.length === 0 ? (
        <div role="status" className={styles.noMatch}>
          <p>No cakes match your filters.</p>
          <Button variant="text" size="inline-sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul key={sort} className={cn(styles.grid, styles.gridDesktop)}>
          {shown.map((product, index) => (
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
      )}
    </ShopGridFrame>
  )
}

type SearchFieldProps = {
  value: string
  onChange: (value: string) => void
}

/** A pill with a search icon and, once something is typed, a button that clears it. */
function SearchField({ value, onChange }: SearchFieldProps) {
  return (
    <div role="search" className={styles.search}>
      <SearchIcon aria-hidden className={styles.searchIcon} />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && onChange("")}
        placeholder="Search cakes"
        aria-label="Search cakes"
        autoComplete="off"
        className={styles.searchInput}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className={styles.searchClear}
        >
          <XIcon aria-hidden className={styles.searchClearIcon} />
        </button>
      )}
    </div>
  )
}

/** A number box for one end of the price range. The label is also its placeholder. */
type PriceFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
}

function PriceField({ label, value, onChange }: PriceFieldProps) {
  return (
    <input
      type="text"
      inputMode="numeric"
      value={value}
      // Digits only (also when pasted), at most 9 of them.
      onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 9))}
      placeholder={label}
      aria-label={label}
      autoComplete="off"
      className={styles.priceInput}
    />
  )
}

/** Cakes whose name contains every typed word (any case); all of them when nothing is typed. */
function filterProducts(products: ProductSummary[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return products
  return products.filter((product) => {
    const name = product.name.toLowerCase()
    return words.every((word) => name.includes(word))
  })
}

type ShopGridFrameProps = {
  /** The search field and sort menu; the skeleton passes grey blocks of the same size. */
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
