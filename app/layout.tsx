import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
    title: 'AI时代汝瓷英语智能教学平台',
    description: '融合AI技术与中国传统汝瓷文化的创新英语学习平台，提供系统化课程、词汇库、自然语音朗读和互动练习',
    keywords: 'AI时代汝瓷英语智能教学平台, 汝瓷英语, 在线英语课程, 英语词汇, 互动练习, Ru Ware English',
    icons: {
        icon: '/images/ru-ware-vase.jpg',
        apple: '/images/ru-ware-vase.jpg',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="zh-CN">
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
