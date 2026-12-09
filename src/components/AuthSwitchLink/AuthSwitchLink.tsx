"use client"

import { Suspense, type ComponentProps } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

type AuthSwitchLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** "/login" or "/register". */
  href: string
}

/**
 * A link between Login and Register that keeps `?redirect=`, so the visitor still ends up where
 * they were going.
 *
 * Reading it needs `useSearchParams`, and these pages are prebuilt, so it sits in Suspense.
 * Until the URL is read, the plain link (no `?redirect=`) shows; it looks the same.
 */
export function AuthSwitchLink({ href, ...linkProps }: AuthSwitchLinkProps) {
  return (
    <Suspense fallback={<Link href={href} {...linkProps} />}>
      <LinkWithRedirect href={href} {...linkProps} />
    </Suspense>
  )
}

function LinkWithRedirect({ href, ...linkProps }: AuthSwitchLinkProps) {
  const redirect = useSearchParams().get("redirect")
  const target = redirect ? `${href}?${new URLSearchParams({ redirect })}` : href
  return <Link href={target} {...linkProps} />
}
