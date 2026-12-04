import type { Metadata } from "next"

import { LoginScreen } from "@/screens/LoginScreen/LoginScreen"

export const metadata: Metadata = {
  title: "Login | Union Bakery",
}

export default function LoginPage() {
  return <LoginScreen />
}
