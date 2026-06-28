import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

// Usaremos Inter temporalmente para font-geist si no está instalada, pero Next 15 suele traer Geist.
// Asumiremos que font-sans es inter y font-display también usará sans por ahora si no tenemos Geist.

export const metadata: Metadata = {
  title: 'AcademIA',
  description: 'Gestor de Tareas Académicas para Maestría',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" data-theme="light">
      <body className={`${inter.variable} ${mono.variable} font-sans bg-background text-foreground antialiased`}>
        {children}
      </body>
    </html>
  )
}
