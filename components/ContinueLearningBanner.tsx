'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface LastStudied {
    slug: string
    chapter: number
    titleCN: string
    sectionTitle?: string
    updatedAt: string
}

export default function ContinueLearningBanner() {
    const [lastStudied, setLastStudied] = useState<LastStudied | null>(null)
    const [completedUnits, setCompletedUnits] = useState(0)

    useEffect(() => {
        try {
            const raw = localStorage.getItem('ruware_last_studied')
            if (raw) {
                setLastStudied(JSON.parse(raw))
            }
            let doneCount = 0
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i)
                if (key && key.startsWith('ruware_progress_')) {
                    const val = JSON.parse(localStorage.getItem(key) || '{}')
                    if (Array.isArray(val.completedSections) && val.completedSections.length > 0) {
                        doneCount++
                    }
                }
            }
            setCompletedUnits(doneCount)
        } catch {
            // ignore storage errors
        }
    }, [])

    if (!lastStudied && completedUnits === 0) return null

    return (
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-ruware-sky-50 to-white border border-ruware-sky-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-soft">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-ruware-sky-500 text-white flex items-center justify-center text-2xl flex-shrink-0">
                    📖
                </div>
                <div>
                    <div className="text-xs font-semibold text-ruware-sky-600 mb-0.5">
                        学习档案 · 已开启 {completedUnits} / 10 个单元进度
                    </div>
                    {lastStudied ? (
                        <div className="text-base font-bold text-ruware-kiln-800">
                            上次学到：Unit {lastStudied.chapter} · {lastStudied.titleCN}
                            {lastStudied.sectionTitle && (
                                <span className="text-sm font-normal text-ruware-kiln-600 ml-2">
                                    ({lastStudied.sectionTitle})
                                </span>
                            )}
                        </div>
                    ) : (
                        <div className="text-base font-bold text-ruware-kiln-800">
                            继续你的汝瓷英语学习之旅
                        </div>
                    )}
                </div>
            </div>

            {lastStudied && (
                <Link
                    href={`/course/${lastStudied.slug}`}
                    className="btn-primary text-sm px-5 py-2.5 whitespace-nowrap"
                >
                    继续学习 →
                </Link>
            )}
        </div>
    )
}
