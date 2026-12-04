import type { Metadata } from "next"

import { RegisterScreen } from "@/screens/RegisterScreen/RegisterScreen"

export const metadata: Metadata = {
  title: "Register | Union Bakery",
}

export default function RegisterPage() {
  return <RegisterScreen />
}
