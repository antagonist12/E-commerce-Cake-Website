import type { Metadata } from "next"
import { Suspense } from "react"
import { EB_Garamond, Montserrat, Rozha_One } from "next/font/google"

import { BackToTop } from "@/components/BackToTop/BackToTop"
import { CartDrawer } from "@/components/CartDrawer/CartDrawer"
import { EmptyCartSuggestions } from "@/components/CartDrawer/components/CartView/EmptyCartSuggestions"
import { Footer } from "@/components/Footer/Footer"
import { LastPageTracker } from "@/components/LastPageTracker/LastPageTracker"
import { Navbar } from "@/components/Navbar/Navbar"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/providers/AuthProvider/AuthProvider"
import { CartProvider } from "@/providers/CartProvider/CartProvider"
import { CheckoutProvider } from "@/providers/CheckoutProvider/CheckoutProvider"
import { DeliveryProvider } from "@/providers/DeliveryProvider/DeliveryProvider"
import { ThemeProvider } from "@/providers/ThemeProvider/ThemeProvider"

import "./globals.css"

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

/** Prices and cake sizes. */
const rozhaOne = Rozha_One({
  variable: "--font-rozha-one",
  subsets: ["latin"],
  weight: "400",
})

/** Italic notes. */
const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
})

/** Not in Figma: hidden until focused, then a page-colored box over the navbar. */
const SKIP_LINK_CLASS =
  "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-foreground focus:uppercase"

export const metadata: Metadata = {
  title: "Union Bakery",
  description: "Handcrafted cakes for every occasion. Made fresh daily.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the "dark" class before React starts, so <html> differs on purpose.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${montserrat.variable} ${rozhaOne.variable} ${ebGaramond.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <DeliveryProvider>
                <CheckoutProvider>
                  <a href="#main-content" className={SKIP_LINK_CLASS}>
                    Skip to content
                  </a>
                  <Navbar />
                  {/* usePathname waits for the route params of dynamic pages. */}
                  <Suspense fallback={null}>
                    <LastPageTracker />
                  </Suspense>
                  {/* tabIndex -1: the skip link can focus it. */}
                  <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                    {children}
                  </main>
                  <Footer />
                  <BackToTop />
                  <CartDrawer
                    emptySuggestions={
                      <Suspense fallback={null}>
                        <EmptyCartSuggestions />
                      </Suspense>
                    }
                  />
                </CheckoutProvider>
              </DeliveryProvider>
            </CartProvider>
          </AuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
