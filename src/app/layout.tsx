import type { Metadata } from "next"
import { EB_Garamond, Montserrat, Rozha_One } from "next/font/google"

import { CartDrawer } from "@/components/CartDrawer/CartDrawer"
import { Footer } from "@/components/Footer/Footer"
import { Navbar } from "@/components/Navbar/Navbar"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/providers/AuthProvider/AuthProvider"
import { CartProvider } from "@/providers/CartProvider/CartProvider"
import { CheckoutProvider } from "@/providers/CheckoutProvider/CheckoutProvider"
import { DeliveryProvider } from "@/providers/DeliveryProvider/DeliveryProvider"
import { ThemeProvider } from "@/providers/ThemeProvider/ThemeProvider"

import "./globals.css"

/** Main font for all text (Figma: Montserrat 400/500/600/700). */
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

/** Display font for prices and cake size numbers (Figma: Rozha One 400). */
const rozhaOne = Rozha_One({
  variable: "--font-rozha-one",
  subsets: ["latin"],
  weight: "400",
})

/** Italic notes, e.g. "*All prices shown are in thousands of rupiah" (Figma: EB Garamond italic 400). */
const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
})

/**
 * "Skip to content" (not in Figma): hidden until it gets keyboard focus, then shown top left over
 * the navbar as a page-colored box (so it stands out from the green bar), with the focus ring.
 */
const SKIP_LINK_CLASS =
  "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-foreground focus:uppercase"

export const metadata: Metadata = {
  title: "Union Bakery",
  description: "Handcrafted cakes for every occasion. Made fresh daily.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: next-themes adds the "dark" class to <html> before React starts,
    // so the server HTML and the browser differ on this one element, on purpose.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${montserrat.variable} ${rozhaOne.variable} ${ebGaramond.variable} h-full antialiased`}
    >
      {/* bg-blend-multiply: the paper texture is multiplied with the page color, so it is the
          texture itself on the white page and only a faint texture on the dark page. A class
          (not CSS in globals.css), because the build dropped it there. */}
      <body className="flex min-h-full flex-col bg-blend-multiply">
        <ThemeProvider>
          {/* Shared login, cart, delivery and checkout state for the navbar, the pages and the cart panel. */}
          <AuthProvider>
            <CartProvider>
              <DeliveryProvider>
                <CheckoutProvider>
                  {/* First thing a keyboard user reaches: jumps past the navbar to the page. */}
                  <a href="#main-content" className={SKIP_LINK_CLASS}>
                    Skip to content
                  </a>
                  <Navbar />
                  {/* tabIndex -1: the skip link can move the focus here. */}
                  <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                    {children}
                  </main>
                  <Footer />
                  <CartDrawer />
                </CheckoutProvider>
              </DeliveryProvider>
            </CartProvider>
          </AuthProvider>
          {/* Short pop-up messages for the whole site, e.g. "Item added to cart". */}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
