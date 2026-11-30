'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

type AssistantMode = 'polish' | 'translate' | 'roleplay' | 'qa'

interface Message {
    role: 'user' | 'assistant'
    content: string
    englishSpeech?: string
}

interface AssistantResponse {
    improvedSentence: string
    explanation: string
    grammarPoints?: string[]
    vocabularyTips?: string[]
}

const MODE_CONFIG: Record<
    AssistantMode,
    {
        label: string
        icon: string
        desc: string
        placeholder: string
        examples: string[]
    }
> = {
    polish: {
        label: '表达润色',
        icon: '✨',
        desc: '优化英文句子，使其更符合博物馆与学术表达习惯',
        placeholder: '输入您的英文句子，如：Ru ware is very beauty and come from Song dynasty.',
        examples: [
            'Ru ware is very beauty and come from Song dynasty.',
            'I want to introduce the sky blue color of Ru ware.',
            'The crackle on the surface looks like broken ice.',
            'Only emperor family can use this porcelain.',
        ],
    },
    translate: {
        label: '中译英批改',
        icon: '🌐',
        desc: '输入中文描述（或附上你的试译），获取地道英文译文与词汇解析',
        placeholder: '输入中文句子，如：汝瓷以其天青色釉面和冰裂纹而闻名，体现了宋代简约之美。',
        examples: [
            '汝瓷以其天青色的釉面和冰裂纹而闻名，体现了宋代简约之美。',
            '雨过天晴云破处，这般颜色做将来。',
            '满釉支烧工艺会在汝瓷底部留下细小的芝麻钉痕迹。',
            '汝窑位居宋代五大名窑之首。',
        ],
    },
    roleplay: {
        label: '导览陪练',
        icon: '🏛️',
        desc: 'AI 扮演外国游客与你多轮英文对话，并实时点评你的导览表达',
        placeholder: '用英文向外国游客打招呼或介绍汝瓷...',
        examples: [
            'Welcome to the Ru Ware gallery! This sky-blue porcelain is from the Song Dynasty.',
            'Would you like to know why Ru Ware is so rare today?',
            'Notice the tiny ice-crackle patterns on the glaze surface.',
            'The glaze formula famously includes powdered agate.',
        ],
    },
    qa: {
        label: '知识点答疑',
        icon: '💡',
        desc: '自由提问汝瓷专业术语、语法难点或跨文化表达技巧',
        placeholder: '输入你想了解的问题，如：celadon 和 porcelain 在英文里有什么区别？',
        examples: [
            'celadon 和 porcelain 在英文里有什么区别？',
            '用英文介绍“芝麻钉支烧”有哪些地道表达？',
            '描写陶瓷工艺流程时为什么常用一般现在时被动语态？',
            '“包浆”和“流传有序”用英文怎么说？',
        ],
    },
}

const UNIT_OPTIONS = [
    { id: 0, label: '全书通用（不限单元）' },
    { id: 1, label: 'Unit 1: 汝瓷简介' },
    { id: 2, label: 'Unit 2: 汝瓷釉色艺术' },
    { id: 3, label: 'Unit 3: 汝瓷工艺' },
    { id: 4, label: 'Unit 4: 汝瓷造型与装饰' },
    { id: 5, label: 'Unit 5: 汝瓷设计与创新' },
    { id: 6, label: 'Unit 6: 汝瓷制造与智能生产' },
    { id: 7, label: 'Unit 7: 市场营销与国际贸易' },
    { id: 8, label: 'Unit 8: 汝瓷鉴赏与收藏' },
    { id: 9, label: 'Unit 9: 文化与跨文化交流' },
    { id: 10, label: 'Unit 10: 汝瓷修复与保护' },
]

function AssistantContent() {
    const searchParams = useSearchParams()
    const [mode, setMode] = useState<AssistantMode>('polish')
    const [selectedUnit, setSelectedUnit] = useState<number>(0)
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const unitParam = Number(searchParams.get('unit'))
        if (unitParam >= 1 && unitParam <= 10) {
            setSelectedUnit(unitParam)
        }
    }, [searchParams])

    const speakEnglish = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel()
            const utterance = new SpeechSynthesisUtterance(text)
            utterance.lang = 'en-US'
            utterance.rate = 0.95
            window.speechSynthesis.speak(utterance)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        const userMessage = input.trim()
        setInput('')
        setLoading(true)
        setError('')

        const nextHistory = [...messages, { role: 'user' as const, content: userMessage }]
        setMessages(nextHistory)

        try {
            const response = await fetch('/api/assistant', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sentence: userMessage,
                    mode,
                    unit: selectedUnit,
                    history: mode === 'roleplay' ? messages.slice(-6) : [],
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || '请求失败，请稍后重试')
            }

            const data: AssistantResponse = await response.json()

            const primaryTitle =
                mode === 'roleplay'
                    ? '**游客回复 / 互动提问：**'
                    : mode === 'translate'
                      ? '**参考英文译文：**'
                      : mode === 'qa'
                        ? '**核心英文表达：**'
                        : '**更地道的表达：**'

            const secondaryTitle =
                mode === 'roleplay' ? '**导览表达点评：**' : '**详细解析：**'

            let assistantMessage = `${primaryTitle}\n${data.improvedSentence}\n\n${secondaryTitle}\n${data.explanation}`

            if (data.grammarPoints && data.grammarPoints.length > 0) {
                assistantMessage += `\n\n**语法与句式要点：**\n${data.grammarPoints.map(p => `• ${p}`).join('\n')}`
            }

            if (data.vocabularyTips && data.vocabularyTips.length > 0) {
                assistantMessage += `\n\n**词汇建议：**\n${data.vocabularyTips.map(t => `• ${t}`).join('\n')}`
            }

            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: assistantMessage,
                    englishSpeech: data.improvedSentence,
                },
            ])
        } catch (err) {
            setError(err instanceof Error ? err.message : '发生未知错误')
        } finally {
            setLoading(false)
        }
    }

    const activeConfig = MODE_CONFIG[mode]

    return (
        <div className="min-h-screen bg-ruware-clay-100 py-10">
            <div className="container-custom max-w-5xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 bg-ruware-sky-100 text-ruware-sky-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
                        <span>🤖</span>
                        <span>Qwen3.8 驱动 · 汝瓷英语智能助教</span>
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-ruware-kiln-800 mb-3">
                        AI 汝瓷英语学习助手
                    </h1>
                    <p className="text-base text-ruware-kiln-600 max-w-2xl mx-auto">
                        {activeConfig.desc}
                    </p>
                </div>

                {/* Mode Tabs + Unit Selector */}
                <div className="card p-4 mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        {(Object.keys(MODE_CONFIG) as AssistantMode[]).map(m => (
                            <button
                                key={m}
                                onClick={() => {
                                    setMode(m)
                                    setError('')
                                }}
                                className={mode === m ? 'btn-pill-active' : 'btn-pill'}
                            >
                                <span className="mr-1.5">{MODE_CONFIG[m].icon}</span>
                                <span>{MODE_CONFIG[m].label}</span>
                            </button>
                        ))}
                    </div>

                    <select
                        value={selectedUnit}
                        onChange={e => setSelectedUnit(Number(e.target.value))}
                        className="px-3 py-2 border border-ruware-clay-300 rounded-xl bg-white text-sm text-ruware-kiln-700 outline-none focus:ring-2 focus:ring-ruware-sky-500"
                    >
                        {UNIT_OPTIONS.map(u => (
                            <option key={u.id} value={u.id}>
                                {u.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Chat Container */}
                <div className="card p-6 mb-6">
                    <div className="mb-6 space-y-4 min-h-[340px] max-h-[540px] overflow-y-auto pr-1">
                        {messages.length === 0 ? (
                            <div className="flex items-center justify-center h-[320px]">
                                <div className="text-center max-w-md">
                                    <div className="text-5xl mb-3">{activeConfig.icon}</div>
                                    <h3 className="text-lg font-semibold text-ruware-kiln-800 mb-2">
                                        {activeConfig.label}模式已就绪
                                    </h3>
                                    <p className="text-sm text-ruware-kiln-600">
                                        {activeConfig.desc}，可点击下方示例快速体验
                                    </p>
                                </div>
                            </div>
                        ) : (
                            messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                                            message.role === 'user'
                                                ? 'bg-ruware-sky-500 text-white'
                                                : 'bg-ruware-clay-50 text-ruware-kiln-800 border border-ruware-clay-200'
                                        }`}
                                    >
                                        {message.role === 'assistant' ? (
                                            <div>
                                                <div className="prose prose-sm max-w-none">
                                                    {message.content.split('\n').map((line, i) => {
                                                        if (line.startsWith('**') && line.endsWith('**')) {
                                                            return (
                                                                <h4
                                                                    key={i}
                                                                    className="font-bold text-ruware-kiln-800 mt-3 mb-1 first:mt-0"
                                                                >
                                                                    {line.replace(/\*\*/g, '')}
                                                                </h4>
                                                            )
                                                        }
                                                        if (line.startsWith('• ')) {
                                                            return (
                                                                <li
                                                                    key={i}
                                                                    className="text-ruware-kiln-700 ml-4 text-sm"
                                                                >
                                                                    {line.substring(2)}
                                                                </li>
                                                            )
                                                        }
                                                        if (line.trim()) {
                                                            return (
                                                                <p
                                                                    key={i}
                                                                    className="text-ruware-kiln-700 mb-1.5 text-sm leading-relaxed"
                                                                >
                                                                    {line}
                                                                </p>
                                                            )
                                                        }
                                                        return null
                                                    })}
                                                </div>
                                                {message.englishSpeech && (
                                                    <button
                                                        onClick={() => speakEnglish(message.englishSpeech!)}
                                                        className="mt-3 inline-flex items-center gap-1.5 text-xs bg-white px-3 py-1.5 rounded-lg border border-ruware-clay-200 text-ruware-sky-700 hover:bg-ruware-sky-50"
                                                    >
                                                        <span>🔊</span>
                                                        <span>朗读英文</span>
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-ruware-clay-50 border border-ruware-clay-200 rounded-2xl px-5 py-4 text-sm text-ruware-kiln-600">
                                    AI 助教思考中...
                                </div>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                        <input
                            type="text"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            placeholder={activeConfig.placeholder}
                            className="flex-1 px-4 py-3 border border-ruware-clay-300 rounded-xl focus:ring-2 focus:ring-ruware-sky-500 focus:border-transparent outline-none bg-white text-sm"
                            disabled={loading}
                        />
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="btn-primary px-6 py-3 text-sm disabled:opacity-50"
                            >
                                {loading ? '处理中...' : '发送'}
                            </button>
                            {messages.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMessages([])
                                        setError('')
                                    }}
                                    className="btn-secondary px-4 py-3 text-sm"
                                >
                                    清空
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Examples */}
                <div className="card-warm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-ruware-kiln-800">
                            💡 {activeConfig.label} · 快捷示例
                        </h3>
                        <Link href="/course" className="text-xs text-ruware-sky-600 hover:underline">
                            返回课程目录 →
                        </Link>
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                        {activeConfig.examples.map((ex, idx) => (
                            <button
                                key={idx}
                                onClick={() => setInput(ex)}
                                className="text-left p-3.5 bg-white rounded-xl hover:shadow-soft transition-all border border-ruware-clay-200 hover:border-ruware-sky-400 text-sm text-ruware-kiln-700"
                            >
                                {ex}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function AIAssistantPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-ruware-sky-200 border-t-ruware-sky-500 rounded-full animate-spin"></div>
                </div>
            }
        >
            <AssistantContent />
        </Suspense>
    )
}
