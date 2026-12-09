import Link from "next/link"

import { cacheLife } from "next/cache"

import { FOOTER_COLUMNS, getCopyrightText } from "@/config/site"
import { cn } from "@/lib/utils"

import { styles } from "./Footer.styles"

/** Site-wide footer. Rendered once in the root layout. */
export function Footer() {
  return (
    <footer className={styles.root}>
      <div className={cn(styles.columns, styles.columnsDesktop)}>
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.heading} className={cn(styles.column, styles.columnDesktop)}>
            <p className={styles.heading}>{column.heading}</p>

            <ul className={styles.links}>
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={styles.link}>
                    {link.prefix && <span className={styles.linkPrefix}>{link.prefix} </span>}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className={styles.bottomBar}>
        <p className={cn(styles.copyright, styles.copyrightDesktop)}>
          <CopyrightText />
        </p>
      </div>
    </footer>
  )
}

/**
 * The copyright line with the current year. The time is read inside `use cache` (allowed by
 * Cache Components): prerendered, renewed daily, so no browser clock and no hydration mismatch.
 */
async function CopyrightText() {
  "use cache"
  cacheLife("days")
  return getCopyrightText(new Date().getFullYear())
}
