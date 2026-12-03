import type { Metadata } from "next"
import { EB_Garamond, Montserrat, Rozha_One } from "next/font/google"

import { CartDrawer } from "@/components/CartDrawer/CartDrawer"
import { CartProvider } from "@/components/CartProvider/CartProvider"
import { DeliveryProvider } from "@/components/DeliveryProvider/DeliveryProvider"
import { Footer } from "@/components/Footer/Footer"
import { Navbar } from "@/components/Navbar/Navbar"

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

export const metadata: Metadata = {
  title: "Union Bakery",
  description: "Handcrafted cakes for every occasion. Made fresh daily.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${rozhaOne.variable} ${ebGaramond.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* Shared cart and delivery state for the navbar, the pages and the cart panel. */}
        <CartProvider>
          <DeliveryProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
          </DeliveryProvider>
        </CartProvider>
      </body>
    </html>
  )
}
