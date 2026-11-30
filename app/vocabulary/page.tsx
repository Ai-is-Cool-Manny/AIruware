'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'

interface VocabularyItem {
    word: string
    chinese: string
    example: string
    chapter: number
    chapterTitleCN: string
    level: string
    category?: string
}

export default function VocabularyPage() {
    const [vocabularyData, setVocabularyData] = useState<VocabularyItem[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedLevel, setSelectedLevel] = useState('全部')
    const [selectedChapter, setSelectedChapter] = useState<number>(0)
    const [starredWords, setStarredWords] = useState<Set<string>>(new Set())
    const [onlyStarred, setOnlyStarred] = useState(false)

    const levels = ['全部', '初级', '中级', '高级']

    useEffect(() => {
        try {
            const saved = localStorage.getItem('ruware_vocab_stars')
            if (saved) setStarredWords(new Set(JSON.parse(saved)))
        } catch {
            // ignore
        }
        fetch('/api/vocabulary')
            .then(res => res.json())
            .then(data => {
                setVocabularyData(data.vocabulary || [])
                setLoading(false)
            })
            .catch(() => {
                setLoading(false)
            })
    }, [])

    const toggleStar = (word: string) => {
        const next = new Set(starredWords)
        if (next.has(word)) {
            next.delete(word)
        } else {
            next.add(word)
        }
        setStarredWords(next)
        try {
            localStorage.setItem('ruware_vocab_stars', JSON.stringify(Array.from(next)))
        } catch {
            // ignore
        }
    }

    const chapterOptions = useMemo(() => {
        const map = new Map<number, string>()
        for (const item of vocabularyData) {
            if (item.chapter && !map.has(item.chapter)) {
                map.set(item.chapter, item.chapterTitleCN || `Unit ${item.chapter}`)
            }
        }
        return Array.from(map.entries()).sort((a, b) => a[0] - b[0])
    }, [vocabularyData])

    const filteredVocabulary = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        return vocabularyData.filter(item => {
            const matchesSearch =
                !q ||
                item.word.toLowerCase().includes(q) ||
                item.chinese.toLowerCase().includes(q) ||
                item.example.toLowerCase().includes(q)
            const matchesLevel = selectedLevel === '全部' || item.level === selectedLevel
            const matchesChapter = selectedChapter === 0 || item.chapter === selectedChapter
            const matchesStar = !onlyStarred || starredWords.has(item.word)
            return matchesSearch && matchesLevel && matchesChapter && matchesStar
        })
    }, [vocabularyData, searchQuery, selectedLevel, selectedChapter, onlyStarred, starredWords])

    const speakWord = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel()
            const utterance = new SpeechSynthesisUtterance(text)
            utterance.lang = 'en-US'
            utterance.rate = 0.9
            window.speechSynthesis.speak(utterance)
        }
    }

    return (
        <div className="min-h-screen bg-ruware-clay-100 py-12">
            <div className="container-custom">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 bg-ruware-sky-100 text-ruware-sky-700 px-3 py-1.5 rounded-full text-sm font-medium mb-4">
                        <span>🔤</span>
                        <span>教材同步词汇库</span>
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-ruware-kiln-800 mb-3">
                        汝瓷英语专业词汇库
                    </h1>
                    <p className="text-lg text-ruware-kiln-600">
                        自动提取自全书 10 个单元核心词汇表，共收录 {vocabularyData.length} 个专业词条
                    </p>
                </div>

                {/* Search & Filters */}
                <div className="card p-6 mb-8 space-y-5">
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="md:col-span-2 relative">
                            <input
                                type="text"
                                placeholder="搜索英文词汇、中文释义或例句..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 border border-ruware-clay-300 rounded-xl focus:ring-2 focus:ring-ruware-sky-500 focus:border-transparent outline-none bg-white"
                            />
                            <svg
                                className="w-5 h-5 text-ruware-kiln-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                        </div>

                        <select
                            value={selectedChapter}
                            onChange={e => setSelectedChapter(Number(e.target.value))}
                            className="px-4 py-3 border border-ruware-clay-300 rounded-xl bg-white text-ruware-kiln-700 outline-none focus:ring-2 focus:ring-ruware-sky-500"
                        >
                            <option value={0}>全部单元 (Unit 1-10)</option>
                            {chapterOptions.map(([num, title]) => (
                                <option key={num} value={num}>
                                    Unit {num}: {title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap gap-2">
                            {levels.map(level => (
                                <button
                                    key={level}
                                    onClick={() => setSelectedLevel(level)}
                                    className={
                                        selectedLevel === level ? 'btn-pill-active' : 'btn-pill'
                                    }
                                >
                                    {level}
                                </button>
                            ))}
                            <button
                                onClick={() => setOnlyStarred(!onlyStarred)}
                                className={onlyStarred ? 'btn-pill-active' : 'btn-pill'}
                            >
                                ⭐ 生词本 ({starredWords.size})
                            </button>
                        </div>
                        <span className="text-sm text-ruware-kiln-500">
                            当前显示 <strong className="text-ruware-sky-600">{filteredVocabulary.length}</strong> 个词汇
                        </span>
                    </div>
                </div>

                {/* Vocabulary Grid */}
                {loading ? (
                    <div className="flex justify-center py-16">
                        <div className="w-12 h-12 border-4 border-ruware-sky-200 border-t-ruware-sky-500 rounded-full animate-spin"></div>
                    </div>
                ) : filteredVocabulary.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredVocabulary.map((item, index) => (
                            <div
                                key={`${item.chapter}-${item.word}-${index}`}
                                className="card p-6 hover:shadow-soft-lg transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div>
                                            <h3 className="text-xl font-bold text-ruware-kiln-800">
                                                {item.word}
                                            </h3>
                                            <div className="text-base font-medium text-ruware-sky-700 mt-0.5">
                                                {item.chinese}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => toggleStar(item.word)}
                                                title={starredWords.has(item.word) ? '移出生词本' : '加入生词本'}
                                                className={`p-2 rounded-lg transition-colors ${
                                                    starredWords.has(item.word)
                                                        ? 'bg-amber-100 text-amber-600'
                                                        : 'bg-ruware-clay-100 text-ruware-kiln-400 hover:text-amber-500'
                                                }`}
                                            >
                                                {starredWords.has(item.word) ? '⭐' : '☆'}
                                            </button>
                                            <button
                                                onClick={() => speakWord(item.word)}
                                                title="朗读单词"
                                                className="p-2 rounded-lg bg-ruware-sky-50 text-ruware-sky-600 hover:bg-ruware-sky-100 transition-colors"
                                            >
                                                🔊
                                            </button>
                                        </div>
                                    </div>

                                    {item.example && (
                                        <p className="text-sm text-ruware-kiln-600 mt-3 leading-relaxed bg-ruware-clay-50 p-3 rounded-xl">
                                            {item.example}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between mt-4 pt-3 border-t border-ruware-clay-200 text-xs text-ruware-kiln-500">
                                    <span>
                                        Unit {item.chapter} · {item.chapterTitleCN}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-ruware-clay-100">
                                        {item.level}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card p-12 text-center">
                        <div className="text-4xl mb-3">🔍</div>
                        <p className="text-ruware-kiln-600 mb-4">没有找到匹配的词汇</p>
                        <button
                            onClick={() => {
                                setSearchQuery('')
                                setSelectedLevel('全部')
                                setSelectedChapter(0)
                            }}
                            className="btn-secondary text-sm"
                        >
                            重置筛选条件
                        </button>
                    </div>
                )}

                <div className="mt-10 text-center">
                    <Link href="/course" className="btn-primary inline-block">
                        返回课程目录学习课文
                    </Link>
                </div>
            </div>
        </div>
    )
}
