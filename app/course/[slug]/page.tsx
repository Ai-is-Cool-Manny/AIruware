'use client'

import { useState, useEffect, useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
    playNaturalSpeech,
    stopNaturalSpeech,
    extractEnglishForSpeech,
    type VoiceId,
    type TtsState,
} from '@/lib/tts-player'

interface SubSection {
    id: string
    title: string
}

type SectionCategory = 'objectives' | 'part' | 'answer' | 'teacher' | 'other'

interface StructuredSection {
    id: string
    title: string
    category: SectionCategory
    fullMarkdown: string
    htmlContent?: string
    preview: string
    subsections: SubSection[]
}

interface VocabularyItem {
    word: string
    chinese: string
    example: string
    chapter: number
    chapterTitleCN: string
    level: string
    category?: string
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
    structuredSections: StructuredSection[]
    learningObjectives: string[]
    vocabulary: VocabularyItem[]
    adjacent: {
        prev: { slug: string; frontmatter: { titleCN: string; chapter: number } } | null
        next: { slug: string; frontmatter: { titleCN: string; chapter: number } } | null
    }
}

interface ExerciseOption {
    id: string
    text: string
    correct: boolean
}

interface ChapterExercise {
    id: number
    chapterId: number
    type: 'multiple-choice' | 'matching'
    question: string
    questionCN: string
    options?: ExerciseOption[]
    explanation: string
    explanationCN: string
}

type LearningMode = 'reading' | 'summary' | 'mindmap' | 'practice' | 'ai'
type ReadingView = 'section' | 'full'

const STORAGE_KEY_PREFIX = 'ruware_progress_'

export default function ChapterPage() {
    const params = useParams()
    const slug = params.slug as string

    const [chapter, setChapter] = useState<ChapterData | null>(null)
    const [loading, setLoading] = useState(true)
    const [activeMode, setActiveMode] = useState<LearningMode>('reading')
    const [readingView, setReadingView] = useState<ReadingView>('section')
    const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
    const [mobileTocOpen, setMobileTocOpen] = useState(false)
    const [completedSections, setCompletedSections] = useState<Set<string>>(new Set())
    const [ttsState, setTtsState] = useState<TtsState>({
        status: 'idle',
        currentChunk: 0,
        totalChunks: 0,
    })
    const [speechVoice, setSpeechVoice] = useState<VoiceId>('en-US-JennyNeural')
    const [speechRate, setSpeechRate] = useState(1.0)
    const [revealAnswerKey, setRevealAnswerKey] = useState(false)

    // Chapter-specific exercises state
    const [chapterExercises, setChapterExercises] = useState<ChapterExercise[]>([])
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({})
    const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({})

    useEffect(() => {
        if (!slug) return
        setLoading(true)
        fetch(`/api/chapter/${slug}`)
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    setChapter(null)
                } else {
                    setChapter(data)
                    const sections: StructuredSection[] = data.structuredSections || []
                    const firstTarget =
                        sections.find(s => s.category === 'part') || sections[0]
                    if (firstTarget) {
                        setActiveSectionId(firstTarget.id)
                    }
                    // Load unit exercises from questions.json
                    fetch('/data/questions.json')
                        .then(r => r.json())
                        .then(qData => {
                            const unitId = data.frontmatter?.chapter
                            const filtered = (qData.exercises || []).filter(
                                (ex: ChapterExercise) => ex.chapterId === unitId
                            )
                            setChapterExercises(filtered)
                        })
                        .catch(() => {})
                }
                setLoading(false)
            })
            .catch(() => {
                setLoading(false)
            })
    }, [slug])

    useEffect(() => {
        if (!slug) return
        const saved = localStorage.getItem(STORAGE_KEY_PREFIX + slug)
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                setCompletedSections(new Set(parsed.completedSections || []))
            } catch (e) {
                console.error('Error loading progress:', e)
            }
        } else {
            setCompletedSections(new Set())
        }
    }, [slug])

    const saveProgress = (sections: Set<string>) => {
        if (slug) {
            localStorage.setItem(
                STORAGE_KEY_PREFIX + slug,
                JSON.stringify({
                    completedSections: Array.from(sections),
                    lastUpdated: new Date().toISOString(),
                })
            )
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

    const allSections = chapter?.structuredSections || []
    const trackableSections = useMemo(
        () => allSections.filter(s => s.category === 'part' || s.category === 'objectives'),
        [allSections]
    )

    const currentSectionIndex = allSections.findIndex(s => s.id === activeSectionId)
    const currentSection =
        currentSectionIndex >= 0 ? allSections[currentSectionIndex] : allSections[0]

    useEffect(() => {
        if (!chapter) return
        try {
            localStorage.setItem(
                'ruware_last_studied',
                JSON.stringify({
                    slug: chapter.slug,
                    chapter: chapter.frontmatter.chapter,
                    titleCN: chapter.frontmatter.titleCN,
                    sectionTitle: currentSection?.title || '',
                    updatedAt: new Date().toISOString(),
                })
            )
        } catch {
            // ignore
        }
    }, [chapter, currentSection])

    useEffect(() => {
        return () => {
            stopNaturalSpeech()
        }
    }, [])

    const toggleSpeakSection = () => {
        if (ttsState.status !== 'idle') {
            stopNaturalSpeech()
            setTtsState({ status: 'idle', currentChunk: 0, totalChunks: 0 })
            return
        }
        const sourceMd =
            readingView === 'section' && currentSection
                ? currentSection.fullMarkdown
                : chapter?.content || ''
        const cleanEnglish = extractEnglishForSpeech(sourceMd)
        if (!cleanEnglish) return

        playNaturalSpeech(cleanEnglish, {
            voice: speechVoice,
            rate: speechRate,
            onStateChange: setTtsState,
        })
    }

    const progressPercent =
        trackableSections.length > 0
            ? Math.round(
                  (trackableSections.filter(s => completedSections.has(s.id)).length /
                      trackableSections.length) *
                      100
              )
            : 0

    const handleSelectSection = (sectionId: string, subId?: string) => {
        stopNaturalSpeech()
        setTtsState({ status: 'idle', currentChunk: 0, totalChunks: 0 })
        setRevealAnswerKey(false)
        setActiveSectionId(sectionId)
        setActiveMode('reading')
        setMobileTocOpen(false)
        setTimeout(() => {
            const targetId = subId || sectionId
            const el = document.getElementById(targetId)
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' })
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' })
            }
        }, 60)
    }

    const getCategoryBadge = (category: SectionCategory) => {
        switch (category) {
            case 'objectives':
                return '🎯'
            case 'answer':
                return '✅'
            case 'teacher':
                return '👩‍🏫'
            default:
                return null
        }
    }

    const getLevelBadgeClass = (level?: string) => {
        switch (level) {
            case '初级':
                return 'level-badge level-beginner'
            case '中级':
                return 'level-badge level-intermediate'
            case '高级':
                return 'level-badge level-advanced'
            default:
                return 'level-badge bg-gray-100 text-gray-600'
        }
    }

    const modeTabs = [
        { id: 'reading' as LearningMode, label: '课程学习', icon: '📖' },
        { id: 'summary' as LearningMode, label: '目标与摘要', icon: '📑' },
        { id: 'mindmap' as LearningMode, label: '知识导图', icon: '🗂️' },
        { id: 'practice' as LearningMode, label: '词汇与练习', icon: '📝' },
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
                    <div className="flex items-center justify-between gap-2">
                        <Link
                            href="/course"
                            className="flex items-center gap-2 text-ruware-kiln-600 hover:text-ruware-sky-600 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            <span className="hidden sm:inline">返回目录</span>
                        </Link>

                        <div className="text-center flex-1 px-2 min-w-0">
                            <div className="text-xs sm:text-sm text-ruware-sky-600 font-medium">
                                Unit {chapter.frontmatter.chapter}
                            </div>
                            <div className="text-sm font-semibold text-ruware-kiln-800 truncate">
                                {chapter.frontmatter.titleCN}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setMobileTocOpen(!mobileTocOpen)}
                                className="lg:hidden px-3 py-1.5 rounded-lg bg-ruware-clay-100 text-xs font-medium text-ruware-kiln-700"
                            >
                                目录 ({allSections.length})
                            </button>
                            <span className="text-sm text-ruware-kiln-500 hidden sm:inline">{progressPercent}%</span>
                            <div className="w-14 sm:w-16 h-2 bg-ruware-clay-200 rounded-full overflow-hidden">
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
                            {modeTabs.map(tab => (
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

            {/* Mobile TOC Drawer */}
            {mobileTocOpen && (
                <div className="lg:hidden bg-white border-b border-ruware-clay-200 p-4 shadow-soft">
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-semibold text-ruware-kiln-800 text-sm">
                            本单元目录（共 {allSections.length} 节）
                        </span>
                        <button
                            onClick={() => setMobileTocOpen(false)}
                            className="text-xs text-ruware-kiln-500"
                        >
                            收起
                        </button>
                    </div>
                    <div className="space-y-1 max-h-72 overflow-y-auto">
                        {allSections.map(sec => (
                            <button
                                key={sec.id}
                                onClick={() => handleSelectSection(sec.id)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                                    activeSectionId === sec.id
                                        ? 'bg-ruware-sky-50 text-ruware-sky-700 font-medium'
                                        : 'text-ruware-kiln-700 hover:bg-ruware-clay-100'
                                }`}
                            >
                                {getCategoryBadge(sec.category) && (
                                    <span>{getCategoryBadge(sec.category)}</span>
                                )}
                                <span className="truncate">{sec.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="container-custom py-6">
                <div className="flex gap-6">
                    {/* Desktop Sidebar - Full Hierarchical Table of Contents */}
                    <aside className="hidden lg:block w-76 flex-shrink-0">
                        <div className="sticky top-36 space-y-4">
                            <div className="card p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold text-ruware-kiln-800">
                                        单元目录（{allSections.length} 节）
                                    </h3>
                                    <span className="text-xs text-ruware-kiln-500">
                                        {trackableSections.filter(s => completedSections.has(s.id)).length}/
                                        {trackableSections.length} 完成
                                    </span>
                                </div>

                                <div className="progress-bar mb-4">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${progressPercent}%` }}
                                    ></div>
                                </div>

                                <nav className="space-y-1 max-h-[58vh] overflow-y-auto scrollbar-thin pr-1">
                                    {allSections.map(sec => {
                                        const isActive = activeSectionId === sec.id
                                        const badge = getCategoryBadge(sec.category)
                                        return (
                                            <div key={sec.id}>
                                                <div
                                                    className={isActive ? 'toc-item-active' : 'toc-item'}
                                                    onClick={() => handleSelectSection(sec.id)}
                                                >
                                                    <button
                                                        onClick={e => {
                                                            e.stopPropagation()
                                                            toggleSectionComplete(sec.id)
                                                        }}
                                                        title="标记本节完成"
                                                        className={
                                                            completedSections.has(sec.id)
                                                                ? 'checkbox-custom-checked'
                                                                : 'checkbox-custom'
                                                        }
                                                    >
                                                        {completedSections.has(sec.id) && (
                                                            <svg
                                                                className="w-3 h-3 text-white"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth={3}
                                                                    d="M5 13l4 4L19 7"
                                                                />
                                                            </svg>
                                                        )}
                                                    </button>
                                                    {badge && <span className="text-xs">{badge}</span>}
                                                    <span className="flex-1 truncate text-sm">{sec.title}</span>
                                                </div>

                                                {/* Nested H3 Subsections */}
                                                {isActive && sec.subsections.length > 0 && (
                                                    <div className="ml-7 pl-3 border-l-2 border-ruware-sky-200 my-1 space-y-1">
                                                        {sec.subsections.map(sub => (
                                                            <button
                                                                key={sub.id}
                                                                onClick={() => handleSelectSection(sec.id, sub.id)}
                                                                className="block w-full text-left text-xs text-ruware-kiln-600 hover:text-ruware-sky-600 py-1 truncate"
                                                            >
                                                                • {sub.title}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </nav>
                            </div>

                            {/* Adjacent Chapters */}
                            <div className="card p-4">
                                <h3 className="font-semibold text-ruware-kiln-800 mb-3">章节导航</h3>
                                <div className="space-y-2">
                                    {chapter.adjacent.prev && (
                                        <Link
                                            href={`/course/${chapter.adjacent.prev.slug}`}
                                            className="chapter-nav-card block"
                                        >
                                            <div className="text-xs text-ruware-kiln-500">← 上一单元</div>
                                            <div className="text-sm font-medium text-ruware-kiln-800 truncate">
                                                Unit {chapter.adjacent.prev.frontmatter.chapter}:{' '}
                                                {chapter.adjacent.prev.frontmatter.titleCN}
                                            </div>
                                        </Link>
                                    )}
                                    {chapter.adjacent.next && (
                                        <Link
                                            href={`/course/${chapter.adjacent.next.slug}`}
                                            className="chapter-nav-card block"
                                        >
                                            <div className="text-xs text-ruware-kiln-500">下一单元 →</div>
                                            <div className="text-sm font-medium text-ruware-kiln-800 truncate">
                                                Unit {chapter.adjacent.next.frontmatter.chapter}:{' '}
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
                                    {chapter.frontmatter.icon || '🏺'}
                                </div>
                                <div className="flex-1 min-w-0">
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
                                    <h2 className="text-lg lg:text-xl text-ruware-kiln-700">
                                        {chapter.frontmatter.titleCN}
                                    </h2>

                                    <div className="flex flex-wrap gap-4 mt-4 text-sm text-ruware-kiln-500">
                                        {chapter.frontmatter.duration && (
                                            <span>⏱️ {chapter.frontmatter.duration}</span>
                                        )}
                                        <span>📑 {allSections.length} 个完整模块</span>
                                        <span>🔤 {chapter.vocabulary.length} 个核心词汇</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mode Content */}
                        <div className="card p-6 lg:p-10">
                            {activeMode === 'reading' && (
                                <div>
                                    {/* Reading View Switcher */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-ruware-clay-200">
                                        <div className="flex items-center gap-2 bg-ruware-clay-100 p-1 rounded-xl">
                                            <button
                                                onClick={() => setReadingView('section')}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                                    readingView === 'section'
                                                        ? 'bg-white text-ruware-sky-600 shadow-sm'
                                                        : 'text-ruware-kiln-600'
                                                }`}
                                            >
                                                分节精读
                                            </button>
                                            <button
                                                onClick={() => setReadingView('full')}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                                    readingView === 'full'
                                                        ? 'bg-white text-ruware-sky-600 shadow-sm'
                                                        : 'text-ruware-kiln-600'
                                                }`}
                                            >
                                                全文通览
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Neural TTS Audio Reader */}
                                            <div className="flex flex-wrap items-center gap-1 bg-ruware-clay-100 p-1 rounded-xl">
                                                <button
                                                    onClick={toggleSpeakSection}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                                        ttsState.status !== 'idle'
                                                            ? 'bg-red-500 text-white'
                                                            : 'bg-white text-ruware-kiln-700 hover:text-ruware-sky-600 shadow-sm'
                                                    }`}
                                                >
                                                    {ttsState.status === 'loading'
                                                        ? `⏳ 合成语音 (${ttsState.currentChunk}/${ttsState.totalChunks}) · 停止`
                                                        : ttsState.status === 'playing'
                                                          ? `⏹ 朗读中 (${ttsState.currentChunk}/${ttsState.totalChunks})`
                                                          : '🎙️ 自然人声朗读'}
                                                </button>
                                                <select
                                                    value={speechVoice}
                                                    onChange={e => setSpeechVoice(e.target.value as VoiceId)}
                                                    className="bg-transparent text-xs text-ruware-kiln-600 px-1.5 py-1 outline-none"
                                                    title="朗读音色"
                                                >
                                                    <option value="en-US-JennyNeural">美式女声</option>
                                                    <option value="en-US-GuyNeural">美式男声</option>
                                                    <option value="en-GB-SoniaNeural">英式女声</option>
                                                </select>
                                                <select
                                                    value={speechRate}
                                                    onChange={e => setSpeechRate(Number(e.target.value))}
                                                    className="bg-transparent text-xs text-ruware-kiln-600 px-1.5 py-1 outline-none"
                                                    title="朗读语速"
                                                >
                                                    <option value={0.8}>0.8x</option>
                                                    <option value={1.0}>1.0x</option>
                                                    <option value={1.2}>1.2x</option>
                                                </select>
                                            </div>

                                            {readingView === 'section' && currentSection && (
                                                <button
                                                    onClick={() => toggleSectionComplete(currentSection.id)}
                                                    className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                                                        completedSections.has(currentSection.id)
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-ruware-sky-50 text-ruware-sky-700 hover:bg-ruware-sky-100'
                                                    }`}
                                                >
                                                    {completedSections.has(currentSection.id)
                                                        ? '✓ 本节已学完'
                                                        : '标记本节完成'}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {readingView === 'section' && currentSection ? (
                                        <div>
                                            {currentSection.category === 'answer' && !revealAnswerKey ? (
                                                <div className="p-8 rounded-2xl bg-ruware-clay-50 border border-ruware-clay-200 text-center my-4">
                                                    <div className="text-4xl mb-3">🔐</div>
                                                    <h4 className="text-lg font-bold text-ruware-kiln-800 mb-2">
                                                        本节为课后参考答案 (Answer Key)
                                                    </h4>
                                                    <p className="text-sm text-ruware-kiln-600 mb-5">
                                                        建议先独立完成各部分练习，再点击下方按钮核对参考答案
                                                    </p>
                                                    <button
                                                        onClick={() => setRevealAnswerKey(true)}
                                                        className="btn-primary text-sm px-6 py-2.5"
                                                    >
                                                        👀 点击显示参考答案
                                                    </button>
                                                </div>
                                            ) : (
                                                <div
                                                    className="prose-ruware"
                                                    dangerouslySetInnerHTML={{
                                                        __html: currentSection.htmlContent || '',
                                                    }}
                                                />
                                            )}

                                            {/* Section Prev/Next Controls */}
                                            <div className="flex items-center justify-between gap-4 mt-10 pt-6 border-t border-ruware-clay-200">
                                                {currentSectionIndex > 0 ? (
                                                    <button
                                                        onClick={() =>
                                                            handleSelectSection(
                                                                allSections[currentSectionIndex - 1].id
                                                            )
                                                        }
                                                        className="btn-secondary text-sm py-2 px-4 max-w-[48%] truncate"
                                                    >
                                                        ← {allSections[currentSectionIndex - 1].title}
                                                    </button>
                                                ) : (
                                                    <div />
                                                )}

                                                {currentSectionIndex < allSections.length - 1 ? (
                                                    <button
                                                        onClick={() => {
                                                            if (!completedSections.has(currentSection.id)) {
                                                                toggleSectionComplete(currentSection.id)
                                                            }
                                                            handleSelectSection(
                                                                allSections[currentSectionIndex + 1].id
                                                            )
                                                        }}
                                                        className="btn-primary text-sm py-2 px-4 max-w-[48%] truncate"
                                                    >
                                                        {allSections[currentSectionIndex + 1].title} →
                                                    </button>
                                                ) : (
                                                    <div />
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            className="prose-ruware"
                                            dangerouslySetInnerHTML={{ __html: chapter.htmlContent }}
                                        />
                                    )}
                                </div>
                            )}

                            {activeMode === 'summary' && (
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-ruware-kiln-800">
                                        📑 学习目标与单元摘要
                                    </h3>

                                    <div className="bg-ruware-sky-50 rounded-2xl p-6 border border-ruware-sky-200">
                                        <h4 className="font-semibold text-ruware-kiln-800 mb-3">
                                            🎯 本单元学习目标 (Learning Objectives)
                                        </h4>
                                        {chapter.learningObjectives.length > 0 ? (
                                            <ul className="space-y-2 text-ruware-kiln-700 text-sm">
                                                {chapter.learningObjectives.map((obj, idx) => (
                                                    <li key={idx} className="flex items-start gap-2">
                                                        <span className="text-ruware-sky-600 font-bold">•</span>
                                                        <span>{obj}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-ruware-kiln-600 text-sm">
                                                {chapter.frontmatter.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="font-semibold text-ruware-kiln-800">
                                            全部模块概览（点击可直达学习）
                                        </h4>
                                        {allSections.map((sec, index) => (
                                            <button
                                                key={sec.id}
                                                onClick={() => handleSelectSection(sec.id)}
                                                className="w-full text-left flex items-start gap-4 p-4 bg-ruware-clay-50 hover:bg-ruware-sky-50 rounded-xl transition-colors"
                                            >
                                                <div className="w-8 h-8 bg-ruware-sky-100 rounded-lg flex items-center justify-center text-sm font-bold text-ruware-sky-600 flex-shrink-0">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        {getCategoryBadge(sec.category) && (
                                                            <span>{getCategoryBadge(sec.category)}</span>
                                                        )}
                                                        <h5 className="font-medium text-ruware-kiln-800">
                                                            {sec.title}
                                                        </h5>
                                                    </div>
                                                    {sec.preview && (
                                                        <p className="text-sm text-ruware-kiln-600 mt-1 line-clamp-2">
                                                            {sec.preview}...
                                                        </p>
                                                    )}
                                                    {sec.subsections.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                                            {sec.subsections.map(sub => (
                                                                <span
                                                                    key={sub.id}
                                                                    className="text-xs bg-white px-2 py-0.5 rounded border border-ruware-clay-200 text-ruware-kiln-600"
                                                                >
                                                                    {sub.title}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeMode === 'mindmap' && (
                                <div className="space-y-6">
                                    <div className="text-center">
                                        <h3 className="text-xl font-bold text-ruware-kiln-800 mb-2">
                                            🗂️ 单元知识结构导图
                                        </h3>
                                        <p className="text-sm text-ruware-kiln-600">
                                            点击任意知识节点可直接跳转至对应课文
                                        </p>
                                    </div>

                                    <div className="bg-ruware-clay-50 rounded-2xl p-6 border border-ruware-clay-200">
                                        <div className="text-center mb-6">
                                            <span className="inline-block bg-ruware-sky-500 text-white px-5 py-2.5 rounded-xl font-bold shadow-soft">
                                                Unit {chapter.frontmatter.chapter}: {chapter.frontmatter.titleCN}
                                            </span>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-4">
                                            {allSections.map(sec => (
                                                <div
                                                    key={sec.id}
                                                    className="bg-white rounded-xl p-4 border border-ruware-clay-200 shadow-sm"
                                                >
                                                    <button
                                                        onClick={() => handleSelectSection(sec.id)}
                                                        className="font-semibold text-ruware-sky-700 hover:underline text-left text-sm flex items-center gap-1.5"
                                                    >
                                                        {getCategoryBadge(sec.category) && (
                                                            <span>{getCategoryBadge(sec.category)}</span>
                                                        )}
                                                        <span>{sec.title}</span>
                                                    </button>
                                                    {sec.subsections.length > 0 && (
                                                        <div className="mt-2 pl-3 border-l-2 border-ruware-sky-200 space-y-1">
                                                            {sec.subsections.map(sub => (
                                                                <button
                                                                    key={sub.id}
                                                                    onClick={() =>
                                                                        handleSelectSection(sec.id, sub.id)
                                                                    }
                                                                    className="block text-left text-xs text-ruware-kiln-600 hover:text-ruware-sky-600"
                                                                >
                                                                    └ {sub.title}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeMode === 'practice' && (
                                <div className="space-y-8">
                                    {/* Unit Vocabulary */}
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-xl font-bold text-ruware-kiln-800">
                                                🔤 本单元核心词汇 ({chapter.vocabulary.length})
                                            </h3>
                                            <Link
                                                href="/vocabulary"
                                                className="text-sm text-ruware-sky-600 hover:underline"
                                            >
                                                查看全书词汇库 →
                                            </Link>
                                        </div>
                                        {chapter.vocabulary.length > 0 ? (
                                            <div className="grid sm:grid-cols-2 gap-3">
                                                {chapter.vocabulary.map((v, i) => (
                                                    <div
                                                        key={i}
                                                        className="p-4 rounded-xl bg-ruware-clay-50 border border-ruware-clay-200"
                                                    >
                                                        <div className="flex items-baseline justify-between gap-2 mb-1">
                                                            <span className="font-bold text-ruware-kiln-800">
                                                                {v.word}
                                                            </span>
                                                            <span className="text-sm font-medium text-ruware-sky-700">
                                                                {v.chinese}
                                                            </span>
                                                        </div>
                                                        {v.example && (
                                                            <p className="text-xs text-ruware-kiln-600 italic">
                                                                {v.example}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-ruware-kiln-500">本单元暂无提取到词汇表</p>
                                        )}
                                    </div>

                                    {/* Unit Exercises */}
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-xl font-bold text-ruware-kiln-800">
                                                📝 本单元随堂测验 ({chapterExercises.length} 题)
                                            </h3>
                                            <Link
                                                href="/practice"
                                                className="text-sm text-ruware-sky-600 hover:underline"
                                            >
                                                前往完整练习中心 →
                                            </Link>
                                        </div>

                                        {chapterExercises.length > 0 ? (
                                            <div className="space-y-4">
                                                {chapterExercises.map((ex, idx) => {
                                                    const chosen = selectedAnswers[ex.id]
                                                    const revealed = revealedAnswers[ex.id]
                                                    const correctOpt = ex.options?.find(o => o.correct)
                                                    return (
                                                        <div
                                                            key={ex.id}
                                                            className="p-5 rounded-xl bg-ruware-clay-50 border border-ruware-clay-200"
                                                        >
                                                            <div className="font-semibold text-ruware-kiln-800 mb-1">
                                                                {idx + 1}. {ex.question}
                                                            </div>
                                                            <div className="text-sm text-ruware-kiln-600 mb-3">
                                                                {ex.questionCN}
                                                            </div>
                                                            {ex.options && (
                                                                <div className="grid sm:grid-cols-2 gap-2 mb-3">
                                                                    {ex.options.map(opt => {
                                                                        const isSel = chosen === opt.id
                                                                        let cls =
                                                                            'border-ruware-clay-200 bg-white hover:border-ruware-sky-400'
                                                                        if (revealed) {
                                                                            if (opt.correct) {
                                                                                cls = 'border-green-500 bg-green-50'
                                                                            } else if (isSel && !opt.correct) {
                                                                                cls = 'border-red-500 bg-red-50'
                                                                            }
                                                                        } else if (isSel) {
                                                                            cls = 'border-ruware-sky-500 bg-ruware-sky-50'
                                                                        }
                                                                        return (
                                                                            <button
                                                                                key={opt.id}
                                                                                disabled={revealed}
                                                                                onClick={() =>
                                                                                    setSelectedAnswers(prev => ({
                                                                                        ...prev,
                                                                                        [ex.id]: opt.id,
                                                                                    }))
                                                                                }
                                                                                className={`p-3 rounded-lg border text-left text-sm ${cls}`}
                                                                            >
                                                                                {opt.text}
                                                                            </button>
                                                                        )
                                                                    })}
                                                                </div>
                                                            )}
                                                            {!revealed && chosen && (
                                                                <button
                                                                    onClick={() =>
                                                                        setRevealedAnswers(prev => ({
                                                                            ...prev,
                                                                            [ex.id]: true,
                                                                        }))
                                                                    }
                                                                    className="btn-primary text-xs py-1.5 px-4"
                                                                >
                                                                    核对答案
                                                                </button>
                                                            )}
                                                            {revealed && (
                                                                <div className="mt-2 text-xs p-3 rounded-lg bg-white border border-ruware-clay-200 text-ruware-kiln-700">
                                                                    <div className="font-semibold mb-1">
                                                                        {chosen === correctOpt?.id
                                                                            ? '✓ 回答正确'
                                                                            : `✗ 正确答案：${correctOpt?.text}`}
                                                                    </div>
                                                                    <div>{ex.explanationCN || ex.explanation}</div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <Link
                                                href="/practice"
                                                className="btn-primary inline-flex items-center gap-2"
                                            >
                                                前往练习中心
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeMode === 'ai' && (
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-ruware-kiln-800">
                                        🤖 AI 助教与本单元练习
                                    </h3>
                                    <p className="text-ruware-kiln-600">
                                        您可以将本单元的句子或自己仿写的英文介绍输入 AI 助教，获取地道润色、语法分析与词汇建议。
                                    </p>

                                    <Link
                                        href={`/assistant?unit=${chapter.frontmatter.chapter}`}
                                        className="btn-primary inline-flex items-center gap-2"
                                    >
                                        <span>带着 Unit {chapter.frontmatter.chapter} 上下文打开 AI 助教</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile Bottom Navigation */}
                        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-ruware-clay-200 p-3 z-30">
                            <div className="flex items-center justify-between gap-2">
                                {chapter.adjacent.prev ? (
                                    <Link
                                        href={`/course/${chapter.adjacent.prev.slug}`}
                                        className="flex-1 btn-secondary text-center text-xs py-2"
                                    >
                                        ← 上一单元
                                    </Link>
                                ) : (
                                    <div className="flex-1" />
                                )}

                                <button
                                    onClick={() => {
                                        const allIds = trackableSections.map(s => s.id)
                                        const newCompleted = new Set(allIds)
                                        setCompletedSections(newCompleted)
                                        saveProgress(newCompleted)
                                    }}
                                    className="btn-pill text-xs"
                                >
                                    全部完成
                                </button>

                                {chapter.adjacent.next ? (
                                    <Link
                                        href={`/course/${chapter.adjacent.next.slug}`}
                                        className="flex-1 btn-primary text-center text-xs py-2"
                                    >
                                        下一单元 →
                                    </Link>
                                ) : (
                                    <div className="flex-1" />
                                )}
                            </div>
                        </div>

                        <div className="h-20 lg:hidden"></div>
                    </main>
                </div>
            </div>
        </div>
    )
}
