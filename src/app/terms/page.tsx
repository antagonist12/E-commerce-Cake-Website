import type { Metadata } from "next"

import { ComingSoonScreen } from "@/screens/ComingSoonScreen/ComingSoonScreen"

export const metadata: Metadata = {
  title: "Terms of Service | Union Bakery",
}

export default function TermsPage() {
  return <ComingSoonScreen title="Terms of Service" />
}
