import { ReactNode } from 'react'
import type { Metadata } from 'next'
import AuthProvider from '@/providers/AuthProvider'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'E-learning Platform - Learn Anything, Anytime',
  description: 'Connect with expert instructors and access world-class courses',
}

type RootLayoutProps = {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
      </head>
      <body data-theme="light">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
