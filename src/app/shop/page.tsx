import type { Metadata } from "next"

import { ShopScreen } from "@/screens/ShopScreen/ShopScreen"

export const metadata: Metadata = {
  title: "Shop | Union Bakery",
}

export default function ShopPage() {
  return <ShopScreen />
}
