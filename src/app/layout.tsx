import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
    title: 'InterviewGuard - Secure Interview Platform',
    description: 'Professional interview platform with advanced anti-cheat protection',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-white antialiased">
                {children}
            </body>
        </html>
    )
}
