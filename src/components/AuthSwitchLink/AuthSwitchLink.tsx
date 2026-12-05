"use client"

import { Suspense, type ComponentProps } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

type AuthSwitchLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** "/login" or "/register". */
  href: string
}

/**
 * A link between Login and Register that keeps the current `?redirect=`, so the visitor still
 * ends up where they were going after logging in on the other page.
 *
 * Reading the URL's `?redirect=` needs `useSearchParams`, and Login/Register are prebuilt pages,
 * so Next needs a Suspense boundary around it. Until the browser has the URL, the plain link
 * (without `?redirect=`) is shown; it looks exactly the same.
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
