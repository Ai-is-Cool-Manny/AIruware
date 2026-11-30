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
            case '初级':
                return 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
            case '中级':
                return 'bg-sky-50 text-sky-700 border border-sky-200/80'
            case '高级':
                return 'bg-purple-50 text-purple-700 border border-purple-200/80'
            default:
                return 'bg-gray-100 text-gray-600'
        }
    }

    return (
        <div className="min-h-screen bg-white text-[#1d1d1f]">
            {/* Apple-style Flagship Dark Hero Section */}
            <section className="relative bg-[#07090b] text-white overflow-hidden">
                {/* Subtle sky-blue ambient glow behind vase */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                        background:
                            'radial-gradient(circle at 70% 50%, rgba(125, 196, 219, 0.22) 0%, rgba(7, 9, 11, 0) 58%)',
                    }}
                />

                <div className="container-custom relative z-10 py-16 lg:py-24">
                    <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                        {/* Left Typography */}
                        <div className="lg:col-span-7 text-center lg:text-left">
                            <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#86c5da] font-medium mb-4">
                                Ru Ware English · Intelligent Learning
                            </p>

                            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.12] mb-5">
                                AI时代汝瓷英语
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#a7dce8] via-[#d7eff6] to-[#86c5da] mt-1">
                                    智能教学平台
                                </span>
                            </h1>

                            <p className="text-base sm:text-xl text-[#a1a1a6] max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed font-normal">
                                一抹天青釉色，一场跨越千年的双语对话。融合宋代汝瓷美学、真人级语音伴读与 AI 情景教学。
                            </p>

                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
                                <Link
                                    href="/course"
                                    className="inline-flex items-center px-7 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-all shadow-lg shadow-[#0071e3]/20"
                                >
                                    开始探索课程
                                </Link>
                                <Link
                                    href="/assistant"
                                    className="inline-flex items-center gap-1 px-5 py-3 text-[#2997ff] hover:text-[#5fb3ff] text-sm font-medium transition-colors group"
                                >
                                    <span>体验 AI 助教</span>
                                    <span className="group-hover:translate-x-0.5 transition-transform">›</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right Museum Product Showcase */}
                        <div className="lg:col-span-5 flex justify-center">
                            <div className="relative w-64 sm:w-80 lg:w-[340px] aspect-[4/5] rounded-3xl overflow-hidden ring-1 ring-white/10 shadow-2xl bg-[#07090b]">
                                <img
                                    src="/images/ru-ware-vase.jpg"
                                    alt="宋代汝窑天青釉玉壶春瓶"
                                    className="w-full h-full object-cover object-center"
                                />
                                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#07090b] to-transparent" />
                                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-[11px] text-[#a1a1a6]">
                                    <span>北宋 · 汝窑天青釉</span>
                                    <span className="text-[#86c5da]">Sky-Blue Celadon</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Course Showcase Section - Apple Light Neutral Surface */}
            <section className="py-20 bg-[#f5f5f7]">
                <div className="container-custom">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#1d1d1f] mb-3">
                            十单元系统课程
                        </h2>
                        <p className="text-base sm:text-lg text-[#6e6e73]">
                            从历史釉色到鉴赏修复，循序渐进掌握汝瓷专业英语
                        </p>
                    </div>

                    {/* Apple-style Segmented Filter Pills */}
                    <div className="flex justify-center mb-10">
                        <div className="inline-flex flex-wrap justify-center gap-1.5 bg-black/[0.05] p-1.5 rounded-full">
                            {levels.map(level => (
                                <button
                                    key={level}
                                    onClick={() => setSelectedLevel(level)}
                                    className={`px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                                        selectedLevel === level
                                            ? 'bg-white text-[#1d1d1f] shadow-sm'
                                            : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                                    }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <ContinueLearningBanner />

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-10 h-10 border-4 border-black/10 border-t-[#0071e3] rounded-full animate-spin"></div>
                        </div>
                    ) : filteredChapters.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredChapters.map(chapter => (
                                <Link
                                    key={chapter.slug}
                                    href={`/course/${chapter.slug}`}
                                    className="group bg-white rounded-3xl p-7 border border-black/[0.04] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-5">
                                            <span className="text-xs font-semibold tracking-wider uppercase text-[#0071e3]">
                                                Unit {chapter.frontmatter.chapter}
                                            </span>
                                            {chapter.frontmatter.level && (
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getLevelBadgeClass(
                                                        chapter.frontmatter.level
                                                    )}`}
                                                >
                                                    {chapter.frontmatter.level}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-xl font-semibold text-[#1d1d1f] mb-1.5 group-hover:text-[#0071e3] transition-colors">
                                            {chapter.frontmatter.titleCN}
                                        </h3>
                                        <p className="text-xs font-medium text-[#86868b] mb-3">
                                            {chapter.frontmatter.title}
                                        </p>

                                        {chapter.frontmatter.description && (
                                            <p className="text-sm text-[#6e6e73] line-clamp-2 leading-relaxed">
                                                {chapter.frontmatter.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-black/[0.05] flex items-center justify-between text-xs text-[#6e6e73]">
                                        <span>{chapter.frontmatter.lessons || 10} 个学习模块</span>
                                        <span className="text-[#0071e3] font-medium inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                                            进入学习 <span>›</span>
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-white rounded-3xl border border-black/[0.04]">
                            <p className="text-[#6e6e73]">暂无该难度等级的课程</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Apple-style Bento Features Section */}
            <section className="py-20 bg-white">
                <div className="container-custom">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#1d1d1f] mb-3">
                            为深度学习而设计
                        </h2>
                        <p className="text-base sm:text-lg text-[#6e6e73]">
                            将阅读、听力、词库、测验与 AI 对话融为一体
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-[#f5f5f7] rounded-3xl p-8">
                            <div className="text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-3">
                                Natural Audio
                            </div>
                            <h3 className="text-xl font-semibold text-[#1d1d1f] mb-3">
                                预存真人级语音伴读
                            </h3>
                            <p className="text-sm text-[#6e6e73] leading-relaxed">
                                全书 100 节精选英文课文预存神经网络语音，点击即播，支持进度条拖动与多倍速精听。
                            </p>
                        </div>

                        <div className="bg-[#f5f5f7] rounded-3xl p-8">
                            <div className="text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-3">
                                AI Tutor
                            </div>
                            <h3 className="text-xl font-semibold text-[#1d1d1f] mb-3">
                                四模式智能导览陪练
                            </h3>
                            <p className="text-sm text-[#6e6e73] leading-relaxed">
                                涵盖表达润色、中译英批改、博物馆英文导览角色扮演与知识点答疑，按单元上下文精准辅导。
                            </p>
                        </div>

                        <div className="bg-[#f5f5f7] rounded-3xl p-8">
                            <div className="text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-3">
                                Mastery Loop
                            </div>
                            <h3 className="text-xl font-semibold text-[#1d1d1f] mb-3">
                                生词本与错题闭环
                            </h3>
                            <p className="text-sm text-[#6e6e73] leading-relaxed">
                                自动提取全书汝瓷专业词汇，配备 30 道分单元题库、生词收藏夹与错题专项复习。
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Closing Banner */}
            <section className="py-20 bg-[#1d1d1f] text-white">
                <div className="container-custom text-center max-w-3xl mx-auto">
                    <p className="text-xs uppercase tracking-[0.22em] text-[#86c5da] mb-4">
                        Start Your Journey
                    </p>
                    <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight mb-4">
                        一抹天青传千载 · 万象雅言通四海
                    </h2>
                    <p className="text-base text-[#a1a1a6] mb-8">
                        在 AI 时代，用优雅地道的英语讲述中国宋瓷故事
                    </p>
                    <Link
                        href="/course"
                        className="inline-flex items-center px-8 py-3.5 rounded-full bg-white text-[#1d1d1f] hover:bg-[#f5f5f7] text-sm font-semibold transition-all"
                    >
                        立即进入课程 ›
                    </Link>
                </div>
            </section>
        </div>
    )
}
