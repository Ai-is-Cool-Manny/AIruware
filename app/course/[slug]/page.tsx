'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface ChapterSection {
    id: string
    title: string
    level: number
    content: string
}

interface ChapterData {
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
        color?: string
    }
    content: string
    htmlContent: string
    sections: ChapterSection[]
    adjacent: {
        prev: { slug: string; frontmatter: { titleCN: string; chapter: number } } | null
        next: { slug: string; frontmatter: { titleCN: string; chapter: number } } | null
    }
}

type LearningMode = 'reading' | 'summary' | 'mindmap' | 'practice' | 'ai'

const STORAGE_KEY_PREFIX = 'ruware_progress_'

export default function ChapterPage() {
    const params = useParams()
    const slug = params.slug as string

    const [chapter, setChapter] = useState<ChapterData | null>(null)
    const [loading, setLoading] = useState(true)
    const [activeMode, setActiveMode] = useState<LearningMode>('reading')
    const [activeSection, setActiveSection] = useState<string | null>(null)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [completedSections, setCompletedSections] = useState<Set<string>>(new Set())

    // Load chapter data
    useEffect(() => {
        if (slug) {
            fetch(`/api/chapter/${slug}`)
                .then(res => res.json())
                .then(data => {
                    if (data.error) {
                        setChapter(null)
                    } else {
                        setChapter(data)
                        // Set first Part section as active
                        const firstPart = data.sections?.find((s: ChapterSection) =>
                            s.level === 2 && s.title.toLowerCase().includes('part')
                        )
                        if (firstPart) {
                            setActiveSection(firstPart.id)
                        }
                    }
                    setLoading(false)
                })
                .catch(() => {
                    setLoading(false)
                })
        }
    }, [slug])

    // Load progress from localStorage
    useEffect(() => {
        if (slug) {
            const saved = localStorage.getItem(STORAGE_KEY_PREFIX + slug)
            if (saved) {
                try {
                    const parsed = JSON.parse(saved)
                    setCompletedSections(new Set(parsed.completedSections || []))
                } catch (e) {
                    console.error('Error loading progress:', e)
                }
            }
        }
    }, [slug])

    // Save progress to localStorage
    const saveProgress = (sections: Set<string>) => {
        if (slug) {
            localStorage.setItem(STORAGE_KEY_PREFIX + slug, JSON.stringify({
                completedSections: Array.from(sections),
                lastUpdated: new Date().toISOString()
            }))
        }
    }

    const toggleSectionComplete = (sectionId: string) => {
        const newCompleted = new Set(completedSections)
        if (newCompleted.has(sectionId)) {
            newCompleted.delete(sectionId)
        } else {
            newCompleted.add(sectionId)
        }
        setCompletedSections(newCompleted)
        saveProgress(newCompleted)
    }

    const getLevelBadgeClass = (level?: string) => {
        switch (level) {
            case '初级': return 'level-badge level-beginner'
            case '中级': return 'level-badge level-intermediate'
            case '高级': return 'level-badge level-advanced'
            default: return 'level-badge bg-gray-100 text-gray-600'
        }
    }

    // Get parts (h2 sections that start with "Part")
    const parts = chapter?.sections?.filter(s =>
        s.level === 2 && (s.title.toLowerCase().startsWith('part ') || s.title.match(/^Part \d+/i))
    ) || []

    // Calculate progress
    const progressPercent = parts.length > 0
        ? Math.round((completedSections.size / parts.length) * 100)
        : 0

    // Mode tabs configuration
    const modeTabs = [
        { id: 'reading' as LearningMode, label: '全文阅读', icon: '📖' },
        { id: 'summary' as LearningMode, label: '摘要', icon: '📑' },
        { id: 'mindmap' as LearningMode, label: '思维导图', icon: '🗂️' },
        { id: 'practice' as LearningMode, label: '练习', icon: '📝' },
        { id: 'ai' as LearningMode, label: 'AI助教', icon: '🤖' },
    ]

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-ruware-sky-200 border-t-ruware-sky-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-ruware-kiln-600">加载课程中...</p>
                </div>
            </div>
        )
    }

    if (!chapter) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="text-5xl mb-4">📚</div>
                    <h2 className="text-2xl font-bold text-ruware-kiln-800 mb-2">课程未找到</h2>
                    <p className="text-ruware-kiln-600 mb-6">抱歉，该课程不存在</p>
                    <Link href="/course" className="btn-primary inline-block">
                        返回课程目录
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-ruware-clay-100">
            {/* Top Navigation Bar */}
            <div className="sticky top-0 z-40 bg-white border-b border-ruware-clay-200">
                <div className="container-custom py-3">
                    <div className="flex items-center justify-between">
                        {/* Back Link */}
                        <Link href="/course" className="flex items-center gap-2 text-ruware-kiln-600 hover:text-ruware-sky-600 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            <span className="hidden sm:inline">返回目录</span>
                        </Link>

                        {/* Chapter Title */}
                        <div className="text-center flex-1 px-4">
                            <div className="text-sm text-ruware-sky-600 font-medium">
                                Unit {chapter.frontmatter.chapter}
                            </div>
                            <div className="text-sm font-semibold text-ruware-kiln-800 truncate">
                                {chapter.frontmatter.titleCN}
                            </div>
                        </div>

                        {/* Progress */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-ruware-kiln-500 hidden sm:inline">{progressPercent}%</span>
                            <div className="w-16 h-2 bg-ruware-clay-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-ruware-sky-500 rounded-full transition-all duration-300"
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mode Tabs */}
                <div className="border-t border-ruware-clay-200 bg-ruware-clay-50">
                    <div className="container-custom">
                        <div className="flex overflow-x-auto scrollbar-hide py-2 gap-1">
                            {modeTabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveMode(tab.id)}
                                    className={activeMode === tab.id ? 'mode-tab-active' : 'mode-tab'}
                                >
                                    <span className="text-lg">{tab.icon}</span>
                                    <span className="text-xs whitespace-nowrap">{tab.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="container-custom py-6">
                <div className="flex gap-6">
                    {/* Sidebar - Table of Contents */}
                    <aside className={`hidden lg:block w-72 flex-shrink-0 transition-all duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                        <div className="sticky top-40">
                            <div className="card p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-ruware-kiln-800">目录</h3>
                                    <span className="text-xs text-ruware-kiln-500">
                                        {completedSections.size}/{parts.length} 完成
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div className="progress-bar mb-4">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${progressPercent}%` }}
                                    ></div>
                                </div>

                                {/* TOC Items */}
                                <nav className="space-y-1 max-h-[60vh] overflow-y-auto scrollbar-thin">
                                    {parts.map((part, index) => (
                                        <div
                                            key={part.id}
                                            className={activeSection === part.id ? 'toc-item-active' : 'toc-item'}
                                            onClick={() => setActiveSection(part.id)}
                                        >
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    toggleSectionComplete(part.id)
                                                }}
                                                className={completedSections.has(part.id) ? 'checkbox-custom-checked' : 'checkbox-custom'}
                                            >
                                                {completedSections.has(part.id) && (
                                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </button>
                                            <span className="flex-1 truncate">{part.title}</span>
                                        </div>
                                    ))}
                                </nav>
                            </div>

                            {/* Quick Navigation */}
                            <div className="card p-4 mt-4">
                                <h3 className="font-semibold text-ruware-kiln-800 mb-3">章节导航</h3>
                                <div className="space-y-2">
                                    {chapter.adjacent.prev && (
                                        <Link
                                            href={`/course/${chapter.adjacent.prev.slug}`}
                                            className="chapter-nav-card block"
                                        >
                                            <div className="text-xs text-ruware-kiln-500">← 上一章</div>
                                            <div className="text-sm font-medium text-ruware-kiln-800 truncate">
                                                {chapter.adjacent.prev.frontmatter.titleCN}
                                            </div>
                                        </Link>
                                    )}
                                    {chapter.adjacent.next && (
                                        <Link
                                            href={`/course/${chapter.adjacent.next.slug}`}
                                            className="chapter-nav-card block"
                                        >
                                            <div className="text-xs text-ruware-kiln-500">下一章 →</div>
                                            <div className="text-sm font-medium text-ruware-kiln-800 truncate">
                                                {chapter.adjacent.next.frontmatter.titleCN}
                                            </div>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 min-w-0">
                        {/* Chapter Header */}
                        <div className="card p-6 lg:p-8 mb-6 bg-gradient-to-br from-ruware-sky-50 to-white">
                            <div className="flex items-start gap-4">
                                <div className="w-16 h-16 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                                    {chapter.frontmatter.icon || '📖'}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                                        <span className="text-sm font-medium text-ruware-sky-600">
                                            Unit {chapter.frontmatter.chapter}
                                        </span>
                                        {chapter.frontmatter.level && (
                                            <span className={getLevelBadgeClass(chapter.frontmatter.level)}>
                                                {chapter.frontmatter.level}
                                            </span>
                                        )}
                                    </div>
                                    <h1 className="text-2xl lg:text-3xl font-bold text-ruware-kiln-800 mb-1">
                                        {chapter.frontmatter.title}
                                    </h1>
                                    <h2 className="text-xl text-ruware-kiln-700">
                                        {chapter.frontmatter.titleCN}
                                    </h2>

                                    {/* Meta */}
                                    <div className="flex flex-wrap gap-4 mt-4 text-sm text-ruware-kiln-500">
                                        {chapter.frontmatter.duration && (
                                            <div className="flex items-center gap-1.5">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {chapter.frontmatter.duration}
                                            </div>
                                        )}
                                        {chapter.frontmatter.lessons && (
                                            <div className="flex items-center gap-1.5">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                {chapter.frontmatter.lessons} 个部分
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mode Content */}
                        <div className="card p-6 lg:p-10">
                            {activeMode === 'reading' && (
                                <div className="prose-ruware">
                                    <div dangerouslySetInnerHTML={{ __html: chapter.htmlContent }} />
                                </div>
                            )}

                            {activeMode === 'summary' && (
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-ruware-kiln-800 mb-4">
                                        📑 内容摘要
                                    </h3>

                                    {/* Learning Objectives */}
                                    <div className="bg-ruware-sky-50 rounded-2xl p-6 border border-ruware-sky-200">
                                        <h4 className="font-semibold text-ruware-kiln-800 mb-3">学习目标</h4>
                                        <p className="text-ruware-kiln-600">
                                            完成本单元后，您将能够掌握与"{chapter.frontmatter.title}"相关的核心英语词汇和表达方式。
                                        </p>
                                    </div>

                                    {/* Parts Summary */}
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-ruware-kiln-800">章节概览</h4>
                                        {parts.map((part, index) => (
                                            <div key={part.id} className="flex items-start gap-4 p-4 bg-ruware-clay-50 rounded-xl">
                                                <div className="w-8 h-8 bg-ruware-sky-100 rounded-lg flex items-center justify-center text-sm font-bold text-ruware-sky-600 flex-shrink-0">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <h5 className="font-medium text-ruware-kiln-800">{part.title}</h5>
                                                    <p className="text-sm text-ruware-kiln-600 mt-1">
                                                        {part.content.split('\n').slice(0, 2).join(' ').slice(0, 100)}...
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeMode === 'mindmap' && (
                                <div className="text-center py-12">
                                    <div className="text-5xl mb-4">🗂️</div>
                                    <h3 className="text-xl font-bold text-ruware-kiln-800 mb-2">思维导图</h3>
                                    <p className="text-ruware-kiln-600 mb-6">
                                        可视化展示本章节的知识结构（功能开发中）
                                    </p>
                                    <div className="bg-ruware-clay-100 rounded-2xl p-8 max-w-2xl mx-auto">
                                        <div className="flex items-center justify-center gap-4 flex-wrap">
                                            <div className="bg-ruware-sky-500 text-white px-4 py-2 rounded-xl font-medium">
                                                {chapter.frontmatter.title}
                                            </div>
                                        </div>
                                        <div className="flex justify-center gap-4 mt-6 flex-wrap">
                                            {parts.slice(0, 5).map((part, i) => (
                                                <div key={i} className="bg-white px-3 py-2 rounded-lg text-sm text-ruware-kiln-700 shadow-soft">
                                                    {part.title.replace('Part ', '').split(':')[0]}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeMode === 'practice' && (
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-ruware-kiln-800 mb-4">
                                        📝 练习题
                                    </h3>
                                    <p className="text-ruware-kiln-600 mb-6">
                                        完成以下练习来检验您的学习成果
                                    </p>

                                    <Link
                                        href="/practice"
                                        className="btn-primary inline-flex items-center gap-2"
                                    >
                                        <span>前往练习中心</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </div>
                            )}

                            {activeMode === 'ai' && (
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-ruware-kiln-800 mb-4">
                                        🤖 AI 助教
                                    </h3>
                                    <p className="text-ruware-kiln-600 mb-6">
                                        使用 AI 助教来帮助您学习本章节内容
                                    </p>

                                    <Link
                                        href="/assistant"
                                        className="btn-primary inline-flex items-center gap-2"
                                    >
                                        <span>与 AI 助教对话</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile Bottom Navigation */}
                        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-ruware-clay-200 p-4 z-30">
                            <div className="flex items-center justify-between gap-4">
                                {chapter.adjacent.prev ? (
                                    <Link
                                        href={`/course/${chapter.adjacent.prev.slug}`}
                                        className="flex-1 btn-secondary text-center text-sm py-2"
                                    >
                                        ← 上一章
                                    </Link>
                                ) : <div className="flex-1" />}

                                <button
                                    onClick={() => {
                                        const allPartIds = parts.map(p => p.id)
                                        const newCompleted = new Set(allPartIds)
                                        setCompletedSections(newCompleted)
                                        saveProgress(newCompleted)
                                    }}
                                    className="btn-pill text-xs"
                                >
                                    标记全部完成
                                </button>

                                {chapter.adjacent.next ? (
                                    <Link
                                        href={`/course/${chapter.adjacent.next.slug}`}
                                        className="flex-1 btn-primary text-center text-sm py-2"
                                    >
                                        下一章 →
                                    </Link>
                                ) : <div className="flex-1" />}
                            </div>
                        </div>

                        {/* Spacer for mobile bottom nav */}
                        <div className="h-20 lg:hidden"></div>
                    </main>
                </div>
            </div>
        </div>
    )
}
