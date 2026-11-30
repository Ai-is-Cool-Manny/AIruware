import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-inter'
})

export const metadata: Metadata = {
    title: '汝瓷英语 - Ru Ware English',
    description: '融合AI技术与中国传统汝瓷文化的创新英语学习平台，提供系统化课程、词汇库和互动练习',
    keywords: 'AI英语学习, 汝瓷英语, 在线英语课程, 英语词汇, 互动练习, Ru Ware English',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="zh-CN" className={inter.variable}>
            <body className="font-sans">
                <Header />
                <main className="min-h-screen">
                    {children}
                </main>
                <Footer />
            </body>
        </html>
    )
}
