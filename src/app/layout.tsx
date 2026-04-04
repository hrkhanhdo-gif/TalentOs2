import type { Metadata } from "next"
import { Inter, Outfit, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { AppProvider } from "@/context/AppContext"
import { Toaster } from "react-hot-toast"

const inter = Inter({ 
  subsets: ["latin"], 
  variable: "--font-inter",
  display: 'swap',
})

const outfit = Outfit({ 
  subsets: ["latin"], 
  variable: "--font-outfit",
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: 'swap',
})

export const metadata: Metadata = {
  title: "TalentOS - Recruitment Management System",
  description: "Advanced AI Recruitment Platform",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${inter.variable} ${outfit.variable} ${jakarta.variable}`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased font-sans bg-slate-50 min-h-screen">
        <AppProvider>
          {children}
          <Toaster position="top-right" />
        </AppProvider>
      </body>
    </html>
  )
}
