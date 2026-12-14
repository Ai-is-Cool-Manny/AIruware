'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import ContinueLearningBanner from '@/components/ContinueLearningBanner'
import UnitBadgeIcon from '@/components/UnitBadgeIcon'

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
            {/* Apple-style Bright Alabaster Flagship Hero Section */}
            <section className="relative bg-[#fbfbfd] text-[#1d1d1f] border-b border-black/[0.05] overflow-hidden">
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(circle at 72% 48%, rgba(134, 197, 218, 0.16) 0%, rgba(251, 251, 253, 0) 55%)',
                    }}
                />

                <div className="container-custom relative z-10 py-14 lg:py-22">
                    <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                        {/* Left Typography */}
                        <div className="lg:col-span-7 text-center lg:text-left">
                            <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#4c879d] font-semibold mb-4">
                                Ru Ware English · Intelligent Learning
                            </p>

                            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-tight leading-[1.14] text-[#1d1d1f] mb-5">
                                AI时代汝瓷英语
                                <span className="block text-[#0071e3] mt-1.5">
                                    智能教学平台
                                </span>
                            </h1>

                            <p className="text-base sm:text-xl text-[#6e6e73] max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed font-normal">
                                一抹天青釉色，一场跨越千年的双语对话。融合宋代汝瓷美学、真人级语音伴读与 AI 情景教学。
                            </p>

                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
                                <Link
                                    href="/course"
                                    className="inline-flex items-center px-7 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-all shadow-md shadow-[#0071e3]/20"
                                >
                                    开始探索课程
                                </Link>
                                <Link
                                    href="/assistant"
                                    className="inline-flex items-center gap-1 px-5 py-3 text-[#0071e3] hover:text-[#005bb5] text-sm font-medium transition-colors group"
                                >
                                    <span>体验 AI 助教</span>
                                    <span className="group-hover:translate-x-0.5 transition-transform">›</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right Museum Product Showcase */}
                        <div className="lg:col-span-5 flex justify-center">
                            <div className="relative w-64 sm:w-76 lg:w-[320px] aspect-[4/5] rounded-[28px] overflow-hidden ring-1 ring-[#c4dfe8] shadow-[0_20px_50px_-15px_rgba(76,135,157,0.22)] bg-gradient-to-b from-[#f5fafc] to-[#e1eef4]">
                                <img
                                    src="/images/ru-ware-vase-cutout.png"
                                    alt="宋代汝窑天青釉玉壶春瓶"
                                    className="w-full h-full object-contain p-4 drop-shadow-[0_18px_28px_rgba(30,58,72,0.18)]"
                                />
                                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#e1eef4]/90 to-transparent" />
                                <div className="absolute bottom-4 inset-x-5 flex items-center justify-between text-[11px] font-medium text-[#1d1d1f]/75">
                                    <span>北宋 · 汝窑天青釉</span>
                                    <span className="text-[#4c879d]">Sky-Blue Celadon</span>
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
                            《AI时代汝瓷英语》电子教材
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
                                        <div className="flex items-start justify-between gap-3 mb-5">
                                            <div className="flex items-center gap-3">
                                                <UnitBadgeIcon unit={chapter.frontmatter.chapter} size="md" />
                                                <div>
                                                    <span className="text-xs font-semibold tracking-wider uppercase text-[#0071e3] block">
                                                        Unit {chapter.frontmatter.chapter}
                                                    </span>
                                                    {chapter.frontmatter.level && (
                                                        <span
                                                            className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getLevelBadgeClass(
                                                                chapter.frontmatter.level
                                                            )}`}
                                                        >
                                                            {chapter.frontmatter.level}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <h3 className="text-lg sm:text-xl font-semibold text-[#1d1d1f] mb-1.5 group-hover:text-[#0071e3] transition-colors leading-snug">
                                            {chapter.frontmatter.title}
                                        </h3>
                                        <p className="text-sm font-medium text-[#4c879d] mb-3">
                                            {chapter.frontmatter.titleCN}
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

                    {/* Teaching Reform Zone Spotlight Card — Apple Blue-Indigo-Cyan Energy, NO headcount */}
                    <div className="mt-8 rounded-3xl bg-gradient-to-r from-[#eef5ff] via-[#ffffff] to-[#f3efff] border border-[#0071e3]/20 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-xs font-semibold mb-3 shadow-sm">
                                <span>天青出海工坊 · 教改对外展示平台</span>
                            </div>
                            <h3 className="text-2xl font-semibold text-[#1d1d1f] mb-2">
                                跨班共创 · AI 赋能汝瓷文化出海实践
                            </h3>
                            <p className="text-sm sm:text-base text-[#526077] leading-relaxed">
                                集英文短视频社媒运营、汝瓷企业实地调研、AI 创意宣讲与职规赛孵化于一体，全景展示高职英语“课岗对接”教改精彩成果。
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
                            <Link
                                href="/reform"
                                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] hover:opacity-95 text-white text-sm font-medium transition-all shadow-md shadow-[#0071e3]/20"
                            >
                                <span>进入教改专区</span>
                                <span>›</span>
                            </Link>
                            <Link
                                href="/reform/showcase"
                                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white hover:bg-[#eef5ff] text-[#0071e3] text-sm font-medium border border-[#0071e3]/25 transition-all"
                            >
                                <span>浏览精彩成果</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Closing Banner */}
            <section className="py-20 bg-gradient-to-b from-[#f3f9fb] to-[#e6f1f5] text-[#1d1d1f] border-t border-black/[0.05]">
                <div className="container-custom text-center max-w-3xl mx-auto">
                    <p className="text-xs uppercase tracking-[0.22em] text-[#4c879d] font-semibold mb-4">
                        Start Your Journey
                    </p>
                    <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#1d1d1f] mb-4">
                        一抹天青传千载 · 万象雅言通四海
                    </h2>
                    <p className="text-base text-[#6e6e73] mb-8">
                        在 AI 时代，用优雅地道的英语讲述中国宋瓷故事
                    </p>
                    <Link
                        href="/course"
                        className="inline-flex items-center px-8 py-3.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-all shadow-md shadow-[#0071e3]/20"
                    >
                        立即进入课程 ›
                    </Link>
                </div>
            </section>
        </div>
    )
}
