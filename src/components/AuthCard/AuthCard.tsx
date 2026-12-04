import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { styles } from "./AuthCard.styles"

type AuthCardProps = {
  title: string
  description: string
  children: ReactNode
}

/**
 * White box with a title and a short line under it, used for the account boxes on Login
 * ("Returning customers", "New customers") and Register ("New customers").
 */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <section className={cn(styles.root, styles.rootDesktop)}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      <div className={styles.body}>{children}</div>
    </section>
  )
}
