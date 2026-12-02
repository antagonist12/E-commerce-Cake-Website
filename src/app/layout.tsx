import type { Metadata } from "next"
import { Montserrat, Rozha_One } from "next/font/google"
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

export const metadata: Metadata = {
  title: "Antikode Cake Shop",
  description: "Order cakes online.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} ${rozhaOne.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
