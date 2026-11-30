'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import ContinueLearningBanner from '@/components/ContinueLearningBanner'

interface Chapter {
    slug: string
    frontmatter: {
        chapter: number
        title: string
        titleCN: string
        description?: string
        level?: string
        duration?: string
        lessons?: number
        icon?: string
    }
}

export default function HomePage() {
    const [chapters, setChapters] = useState<Chapter[]>([])
    const [selectedLevel, setSelectedLevel] = useState('全部')
    const [loading, setLoading] = useState(true)

    const levels = ['全部', '初级', '中级', '高级']

    useEffect(() => {
        // Fetch chapters from API
        fetch('/api/chapters')
            .then(res => res.json())
            .then(data => {
                setChapters(data.chapters || [])
                setLoading(false)
            })
            .catch(() => {
                setLoading(false)
            })
    }, [])

    const filteredChapters = chapters.filter(chapter => {
        if (selectedLevel === '全部') return true
        return chapter.frontmatter.level === selectedLevel
    })

    const getLevelBadgeClass = (level?: string) => {
        switch (level) {
            case '初级': return 'level-badge level-beginner'
            case '中级': return 'level-badge level-intermediate'
            case '高级': return 'level-badge level-advanced'
            default: return 'level-badge bg-gray-100 text-gray-600'
        }
    }

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative py-20 lg:py-32 overflow-hidden hero-organic-bg">
                <div className="container-custom relative z-10">
                    <div className="max-w-4xl mx-auto text-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 bg-ruware-sky-100 text-ruware-sky-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
                            <span className="text-lg">🏺</span>
                            <span>重新定义电子教材的学习体验</span>
                        </div>

                        {/* Main Title */}
                        <h1 className="text-4xl lg:text-6xl font-bold text-ruware-kiln-800 mb-6 leading-tight">
                            AI时代汝瓷英语
                        </h1>

                        {/* Subtitle */}
                        <p className="text-xl lg:text-2xl text-ruware-sky-600 font-medium mb-6">
                            Ru Ware English in the AI Era
                        </p>

                        {/* Description */}
                        <p className="text-lg text-ruware-kiln-600 max-w-2xl mx-auto mb-10 leading-relaxed">
                            融合中国传统汝瓷文化与现代英语教学，通过AI技术和多模式学习，
                            打造沉浸式的电子教材体验
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/course"
                                className="btn-primary text-lg px-8"
                            >
                                探索课程内容
                            </Link>
                            <Link
                                href="#features"
                                className="btn-secondary text-lg px-8"
                            >
                                了解更多
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-ruware-clay-100 to-transparent"></div>
            </section>

            {/* Course Filter Section */}
            <section className="py-16 bg-ruware-clay-100">
                <div className="container-custom">
                    {/* Section Header */}
                    <div className="text-center mb-10">
                        <h2 className="text-3xl lg:text-4xl font-bold text-ruware-kiln-800 mb-4">
                            课程章节
                        </h2>
                        <p className="text-lg text-ruware-kiln-600">
                            10个单元，全面覆盖汝瓷文化与英语学习
                        </p>
                    </div>

                    {/* Level Filter Pills */}
                    <div className="flex flex-wrap justify-center gap-3 mb-12">
                        {levels.map((level) => (
                            <button
                                key={level}
                                onClick={() => setSelectedLevel(level)}
                                className={selectedLevel === level ? 'btn-pill-active' : 'btn-pill'}
                            >
                                {level}
                            </button>
                        ))}
                    </div>

                    <ContinueLearningBanner />

                    {/* Course Cards Grid */}
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-12 h-12 border-4 border-ruware-sky-200 border-t-ruware-sky-500 rounded-full animate-spin"></div>
                        </div>
                    ) : filteredChapters.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredChapters.map((chapter) => (
                                <Link
                                    key={chapter.slug}
                                    href={`/course/${chapter.slug}`}
                                    className="unit-card group"
                                >
                                    {/* Card Header */}
                                    <div className="p-6 bg-gradient-to-br from-ruware-sky-50 to-white border-b border-ruware-clay-200">
                                        <div className="flex items-start gap-4">
                                            <div className="w-14 h-14 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300">
                                                {chapter.frontmatter.icon || '📖'}
                                            </div>
                                            <div className="flex-1">
                                                <div className="text-sm font-medium text-ruware-sky-600 mb-1">
                                                    Unit {chapter.frontmatter.chapter}
                                                </div>
                                                <h3 className="text-lg font-bold text-ruware-kiln-800 group-hover:text-ruware-sky-600 transition-colors">
                                                    {chapter.frontmatter.title}
                                                </h3>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-6">
                                        <p className="text-ruware-kiln-700 font-medium mb-3">
                                            {chapter.frontmatter.titleCN}
                                        </p>
                                        {chapter.frontmatter.description && (
                                            <p className="text-sm text-ruware-kiln-500 mb-4 line-clamp-2">
                                                {chapter.frontmatter.description}
                                            </p>
                                        )}

                                        {/* Meta Info */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                {chapter.frontmatter.level && (
                                                    <span className={getLevelBadgeClass(chapter.frontmatter.level)}>
                                                        {chapter.frontmatter.level}
                                                    </span>
                                                )}
                                                {chapter.frontmatter.lessons && (
                                                    <span className="text-xs text-ruware-kiln-500">
                                                        {chapter.frontmatter.lessons} 部分
                                                    </span>
                                                )}
                                            </div>
                                            <svg className="w-5 h-5 text-ruware-sky-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <div className="text-4xl mb-4">📚</div>
                            <p className="text-ruware-kiln-600">暂无该难度等级的课程</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 bg-white">
                <div className="container-custom">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-4xl font-bold text-ruware-kiln-800 mb-4">
                            为什么选择我们
                        </h2>
                        <p className="text-lg text-ruware-kiln-600 max-w-2xl mx-auto">
                            AI驱动 × 文化传承，打造独特的英语学习体验
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Feature 1 */}
                        <div className="card-warm p-8 text-center group hover:shadow-soft transition-all duration-300">
                            <div className="w-16 h-16 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 group-hover:scale-110 transition-transform">
                                📖
                            </div>
                            <h3 className="text-xl font-bold text-ruware-kiln-800 mb-3">
                                多模式学习
                            </h3>
                            <p className="text-ruware-kiln-600">
                                全文阅读、摘要、思维导图、练习题、AI助教，多种方式呈现同一内容
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="card-warm p-8 text-center group hover:shadow-soft transition-all duration-300">
                            <div className="w-16 h-16 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 group-hover:scale-110 transition-transform">
                                🤖
                            </div>
                            <h3 className="text-xl font-bold text-ruware-kiln-800 mb-3">
                                AI智能辅导
                            </h3>
                            <p className="text-ruware-kiln-600">
                                每个单元配备AI助教，提供发音练习、语法检查和个性化学习反馈
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="card-warm p-8 text-center group hover:shadow-soft transition-all duration-300">
                            <div className="w-16 h-16 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 group-hover:scale-110 transition-transform">
                                🏺
                            </div>
                            <h3 className="text-xl font-bold text-ruware-kiln-800 mb-3">
                                文化融合
                            </h3>
                            <p className="text-ruware-kiln-600">
                                深度融合汝瓷文化，在学习英语的同时了解中国传统陶瓷艺术精髓
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gradient-to-br from-ruware-sky-500 to-ruware-sky-600">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto text-center text-white">
                        <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                            开始您的汝瓷英语学习之旅
                        </h2>
                        <p className="text-lg opacity-90 mb-8">
                            传承千年文化，掌握国际语言
                        </p>
                        <Link
                            href="/course"
                            className="inline-block bg-white text-ruware-sky-600 px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                        >
                            立即开始学习
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    )
}
