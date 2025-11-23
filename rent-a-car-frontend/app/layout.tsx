import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { RentcarProvider } from "@/contexts/rentcar-context"
import { AuthProvider } from "@/contexts/auth-context"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "Sistema CarGo!",
  description: "Sistema de gestión de alquiler de vehículos",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <AuthProvider>
          <RentcarProvider>
            <Suspense fallback={null}>{children}</Suspense>
          </RentcarProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
