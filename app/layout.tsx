import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/theme-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "قعدة 🧠 - لعبة ثقافية جماعية",
  description: "لعبة ثقافية جماعية تفاعلية بإدارة الراوي",
    generator: 'v0.dev'
}

// Create a client component for the theme provider to avoid hydration issues
function ThemeProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider 
      attribute="class" 
      defaultTheme="system" 
      enableSystem 
      disableTransitionOnChange
      storageKey="qa3da-theme"
    >
      {children}
      <Toaster />
    </ThemeProvider>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProviders>
          {children}
        </ThemeProviders>
      </body>
    </html>
  )
}
