"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"

import { LOGIN_TO_CHECKOUT } from "@/lib/messages"

import { styles } from "./LoginScreen.styles"

/**
 * A note above the Login boxes for a guest sent by PROCEED TO CHECKOUT (the URL has
 * `?redirect=`). Login is prebuilt, so reading the URL needs Suspense; the page looks the same
 * until it is read.
 */
export function CheckoutNote() {
  return (
    <Suspense fallback={null}>
      <Note />
    </Suspense>
  )
}

function Note() {
  const redirect = useSearchParams().get("redirect")
  if (!redirect) return null

  return (
    <p role="status" className={styles.checkoutNote}>
      {LOGIN_TO_CHECKOUT}
    </p>
  )
}
