'use client'

import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import ReformSubNav from '@/components/ReformSubNav'
import {
    SHOWCASE_CATEGORIES,
    SHOWCASE_TEMPLATES,
    type ShowcaseCategory,
    type ShowcaseItem,
} from '@/lib/reform-config'
import type {
    StudentWorkRecord,
    WorkAttachmentItem,
    WorkImageItem,
} from '@/lib/reform-storage'

interface ShowcaseDisplayItem extends ShowcaseItem {
    images?: WorkImageItem[]
    attachments?: WorkAttachmentItem[]
    score?: number | null
}

const CATEGORY_TAG_MAP: Record<ShowcaseCategory, string> = {
    video: '英文短视频 · 社媒运营',
    research: '企业实地调研 · 图文报告',
    'ai-work': 'AI 创作与英文宣讲',
    competition: '职规赛与赛事风采',
}

function extractBvid(url?: string, explicitBvid?: string): string | null {
    if (explicitBvid && /^BV[0-9A-Za-z]+$/.test(explicitBvid)) return explicitBvid
    if (!url) return null
    const m = url.match(/BV[0-9A-Za-z]{8,14}/)
    return m ? m[0] : null
}

function mapWorkToShowcaseItem(w: StudentWorkRecord): ShowcaseDisplayItem {
    const teamDisplay = w.isGroup
        ? w.teamName || `${w.authorName}小组`
        : `${w.authorName} · ${w.className}`
    const membersDisplay = w.isGroup
        ? [w.members || w.authorName, w.className].filter(Boolean).join(' · ')
        : `指导老师：${w.englishTeacher}`

    return {
        id: w.id,
        category: w.category,
        isTemplate: false,
        tag: `${CATEGORY_TAG_MAP[w.category]} · 精选成果`,
        title: w.title,
        teamName: teamDisplay,
        members: membersDisplay,
        dateLabel: new Date(w.updatedAt).toLocaleDateString('zh-CN'),
        summary: w.summary,
        reflection: w.reflection || '用心实践，让世界听见千年汝瓷之声。',
        bilibiliUrl: w.videoUrl || undefined,
        socialPlatform: w.socialPlatform || undefined,
        location: w.location || undefined,
        researchFindings: w.findings.length > 0 ? w.findings : undefined,
        promptSnippet: w.promptSnippet || undefined,
        englishHighlight: w.englishHighlight || undefined,
        competitionName: w.competitionName || undefined,
        mentorNote: w.teacherFeedback || undefined,
        images: w.images,
        attachments: w.attachments,
        score: w.score,
    }
}

function ShowcaseGalleryInner() {
    const searchParams = useSearchParams()
    const [activeCategory, setActiveCategory] = useState<'all' | ShowcaseCategory>('all')
    const [playingId, setPlayingId] = useState<string | null>(null)
    const [liveWorks, setLiveWorks] = useState<ShowcaseDisplayItem[]>([])

    useEffect(() => {
        const cat = searchParams.get('cat') as ShowcaseCategory | null
        if (cat && ['video', 'research', 'ai-work', 'competition'].includes(cat)) {
            setActiveCategory(cat)
        }
    }, [searchParams])

    useEffect(() => {
        fetch('/api/reform/works?scope=public', { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (!data || !Array.isArray(data.items)) return
                const mapped = (data.items as StudentWorkRecord[]).map(mapWorkToShowcaseItem)
                setLiveWorks(mapped)
            })
            .catch(() => {})
    }, [])

    // Real published works appear first; preset templates only fill categories without real works yet
    const categoriesWithLive = new Set(liveWorks.map(w => w.category))
    const fallbackTemplates: ShowcaseDisplayItem[] = SHOWCASE_TEMPLATES.filter(
        tpl => !categoriesWithLive.has(tpl.category)
    )
    const allItems: ShowcaseDisplayItem[] = [...liveWorks, ...fallbackTemplates]
    const visibleItems =
        activeCategory === 'all'
            ? allItems
            : allItems.filter(item => item.category === activeCategory)

    const renderAttachments = (attachments?: WorkAttachmentItem[]) => {
        if (!attachments || attachments.length === 0) return null
        return (
            <div className="mt-4 flex flex-wrap gap-2">
                {attachments.map((att, idx) => (
                    <a
                        key={att.url + idx}
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#eef5ff] hover:bg-[#dfeaff] text-[#0071e3] text-xs font-semibold border border-[#0071e3]/20 transition-colors"
                    >
                        <span>📄 {att.filename}</span>
                        <span>↗</span>
                    </a>
                ))}
            </div>
        )
    }

    const renderExtraImages = (images?: WorkImageItem[]) => {
        if (!images || images.length === 0) return null
        return (
            <div className="grid grid-cols-3 gap-2 mb-4">
                {images.slice(0, 3).map((img, idx) => (
                    <a
                        key={img.url + idx}
                        href={img.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-black/[0.06] bg-[#f1f5f9]"
                    >
                        <img
                            src={img.url}
                            alt={img.caption || '学生作品图片'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {img.caption && (
                            <span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/65 to-transparent px-2 py-1 text-[10px] text-white truncate">
                                {img.caption}
                            </span>
                        )}
                    </a>
                ))}
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f5f9ff] via-white to-[#f7f8fc] text-[#18223a]">
            <ReformSubNav />

            {/* Youthful Apple Exhibition Hero */}
            <section className="relative overflow-hidden bg-gradient-to-r from-[#eef5ff] via-white to-[#f3efff] border-b border-[#0071e3]/12">
                <div
                    className="pointer-events-none absolute -top-20 right-[-5%] w-[440px] h-[440px] rounded-full opacity-60 blur-3xl"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(251, 114, 153, 0.16) 0%, rgba(88, 86, 214, 0.18) 45%, rgba(255,255,255,0) 75%)',
                    }}
                />
                <div className="container-custom relative z-10 py-12 sm:py-16">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0071e3] via-[#5856d6] to-[#06b6d4] text-white text-xs font-semibold shadow-sm mb-4">
                            <span>Student Creations &amp; Highlights</span>
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#18223a] mb-3.5">
                            精彩成果展厅
                        </h1>
                        <p className="text-sm sm:text-lg text-[#4b5870] leading-relaxed">
                            这里记录着工坊同学们亲手创造的每一份高光——小组运营社媒账号制作的{' '}
                            <strong className="text-[#18223a]">英文短视频</strong>、走进汝瓷企业的
                            <strong className="text-[#18223a]">实地调研照片与报告</strong>、
                            <strong className="text-[#18223a]">AI 协同英文宣讲作品</strong>
                            ，以及备战职规赛与外语赛事的成长感悟。
                        </p>
                    </div>

                    {/* Vibrant Category Filter Bar */}
                    <div className="mt-8 flex flex-wrap items-center gap-2.5">
                        {SHOWCASE_CATEGORIES.map(cat => {
                            const active = activeCategory === cat.id
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                                        active
                                            ? `bg-gradient-to-r ${cat.pillColor} text-white shadow-md`
                                            : 'bg-white text-[#4b5870] border border-[#0071e3]/15 hover:border-[#0071e3]/40 hover:text-[#0071e3]'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* Magazine-Style 4-Template Showcase Grid */}
            <div className="container-custom py-10 sm:py-14 space-y-8">
                <div className="grid lg:grid-cols-2 gap-7">
                    {visibleItems.map(item => {
                        const bvid = extractBvid(item.bilibiliUrl, item.bilibiliBvid)
                        const hasExternalVideo =
                            Boolean(item.bilibiliUrl) && !item.isTemplate && !bvid

                        /* ---------- TEMPLATE 1: ENGLISH SHORT VIDEO ---------- */
                        if (item.category === 'video') {
                            return (
                                <article
                                    key={item.id}
                                    className="bg-white rounded-[28px] border border-[#0071e3]/20 shadow-sm hover:shadow-xl hover:shadow-[#0071e3]/10 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                                >
                                    <div>
                                        {/* 16:9 Embedded Video Player Area */}
                                        <div className="relative aspect-video bg-gradient-to-br from-[#eef6ff] via-[#f2f5ff] to-[#ecfeff] border-b border-black/[0.05] overflow-hidden">
                                            {playingId === item.id && bvid ? (
                                                <iframe
                                                    src={`https://player.bilibili.com/player.html?bvid=${bvid}&high_quality=1&danmaku=0`}
                                                    className="w-full h-full border-0"
                                                    allowFullScreen
                                                    title={item.title}
                                                />
                                            ) : (
                                                <div className="w-full h-full p-6 flex flex-col justify-between relative">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#0071e3] to-[#06b6d4] text-white text-xs font-semibold shadow-sm">
                                                            <span>▶ 英文短视频展播</span>
                                                        </span>
                                                        {item.durationLabel && (
                                                            <span className="px-3 py-1 rounded-full bg-white/90 text-[#18223a] text-[11px] font-semibold border border-black/[0.06]">
                                                                {item.durationLabel}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center justify-center my-auto">
                                                        <div className="flex items-center gap-4 bg-white/95 backdrop-blur px-6 py-4 rounded-2xl border border-[#0071e3]/20 shadow-md">
                                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0071e3] to-[#5856d6] text-white flex items-center justify-center text-lg shadow-md flex-shrink-0">
                                                                ▶
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-bold text-[#18223a]">
                                                                    {bvid
                                                                        ? '点击直接在网页内播放视频'
                                                                        : hasExternalVideo
                                                                          ? '点击前往社媒平台观看完整视频'
                                                                          : '视频外链直嵌播放位（支持 B 站外链，不占空间）'}
                                                                </div>
                                                                <div className="text-xs text-[#5c6a82] mt-0.5">
                                                                    {item.socialPlatform ||
                                                                        '小组社媒账号运营作品'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-[#5c6a82] font-medium">
                                                            {item.teamName}
                                                        </span>
                                                        {bvid ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setPlayingId(item.id)
                                                                }
                                                                className="px-3.5 py-1.5 rounded-full bg-[#0071e3] text-white font-semibold hover:opacity-90"
                                                            >
                                                                站内播放 ›
                                                            </button>
                                                        ) : hasExternalVideo ? (
                                                            <a
                                                                href={item.bilibiliUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="px-3.5 py-1.5 rounded-full bg-[#0071e3] text-white font-semibold hover:opacity-90"
                                                            >
                                                                观看视频 ↗
                                                            </a>
                                                        ) : (
                                                            <span className="px-3.5 py-1.5 rounded-full bg-white text-[#0071e3] font-semibold border border-[#0071e3]/25">
                                                                外链直嵌就绪
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-6 sm:p-7">
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                <span className="text-xs font-semibold text-[#0071e3]">
                                                    {item.tag}
                                                </span>
                                                {item.isTemplate ? (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#f5f7fb] text-[#64748b] text-[11px] font-medium border border-black/[0.06]">
                                                        预留模版
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#eef5ff] text-[#0071e3] text-[11px] font-semibold">
                                                        ★ 真实学生作品
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-lg sm:text-xl font-bold text-[#18223a] leading-snug mb-2">
                                                {item.title}
                                            </h2>
                                            <p className="text-xs text-[#64748b] mb-3">
                                                {item.members}
                                            </p>
                                            {renderExtraImages(item.images)}
                                            <p className="text-sm text-[#4b5870] leading-relaxed">
                                                {item.summary}
                                            </p>
                                            {renderAttachments(item.attachments)}
                                        </div>
                                    </div>

                                    <div className="px-6 sm:px-7 pb-6">
                                        <div className="rounded-2xl bg-[#f0f7ff] border border-[#0071e3]/18 p-4">
                                            <p className="text-[11px] font-bold text-[#0071e3] mb-1">
                                                💬 小组实践感悟
                                            </p>
                                            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                                                {item.reflection}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            )
                        }

                        /* ---------- TEMPLATE 2: FIELD RESEARCH PHOTO & REPORT ---------- */
                        if (item.category === 'research') {
                            const hasRealImages = item.images && item.images.length > 0
                            return (
                                <article
                                    key={item.id}
                                    className="bg-white rounded-[28px] border border-[#0891b2]/25 shadow-sm hover:shadow-xl hover:shadow-[#0891b2]/10 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                                >
                                    <div>
                                        {/* 3-Photo Field Gallery Header */}
                                        <div className="p-5 pb-0">
                                            {hasRealImages ? (
                                                <div
                                                    className={`grid gap-2.5 ${
                                                        item.images!.length === 1
                                                            ? 'grid-cols-1'
                                                            : item.images!.length === 2
                                                              ? 'grid-cols-2'
                                                              : 'grid-cols-3'
                                                    }`}
                                                >
                                                    {item.images!.slice(0, 3).map((img, idx) => (
                                                        <a
                                                            key={img.url + idx}
                                                            href={img.url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className={`group relative rounded-2xl overflow-hidden border border-[#0891b2]/20 bg-[#eef6f8] ${
                                                                item.images!.length === 1
                                                                    ? 'aspect-[16/9]'
                                                                    : 'aspect-[4/3]'
                                                            }`}
                                                        >
                                                            <img
                                                                src={img.url}
                                                                alt={img.caption || item.title}
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                            />
                                                            {img.caption && (
                                                                <span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/65 to-transparent px-2.5 py-1.5 text-[11px] font-medium text-white truncate">
                                                                    {img.caption}
                                                                </span>
                                                            )}
                                                        </a>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-3 gap-2.5">
                                                    {(
                                                        item.photoCaptions || [
                                                            '现场照片 01',
                                                            '现场照片 02',
                                                            '小组合影 03',
                                                        ]
                                                    ).map((cap, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#e8f8fa] via-[#f0f9ff] to-[#eef2ff] border border-[#0891b2]/15 p-3 flex flex-col items-center justify-center text-center relative overflow-hidden"
                                                        >
                                                            {idx === 1 ? (
                                                                <img
                                                                    src="/images/ru-ware-vase-cutout.png"
                                                                    alt="汝瓷器物示例"
                                                                    className="h-16 object-contain opacity-90 mb-1"
                                                                />
                                                            ) : (
                                                                <span className="w-9 h-9 rounded-xl bg-white/90 text-[#0891b2] flex items-center justify-center text-base shadow-sm mb-1.5">
                                                                    📷
                                                                </span>
                                                            )}
                                                            <span className="text-[11px] font-semibold text-[#0e7490]">
                                                                {cap}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-6 sm:p-7">
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0891b2]">
                                                    <span>
                                                        📍 {item.location || '企业实地调研'}
                                                    </span>
                                                </span>
                                                {item.isTemplate ? (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#f5f7fb] text-[#64748b] text-[11px] font-medium border border-black/[0.06]">
                                                        预留模版
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#ecfeff] text-[#0891b2] text-[11px] font-semibold">
                                                        ★ 真实实地调研
                                                    </span>
                                                )}
                                            </div>

                                            <h2 className="text-lg sm:text-xl font-bold text-[#18223a] leading-snug mb-1.5">
                                                {item.title}
                                            </h2>
                                            <p className="text-xs text-[#64748b] mb-3.5">
                                                {item.teamName} · {item.members}
                                            </p>
                                            <p className="text-sm text-[#4b5870] leading-relaxed mb-4">
                                                {item.summary}
                                            </p>

                                            {item.researchFindings && (
                                                <div className="rounded-2xl bg-[#f2fbfc] border border-[#0891b2]/15 p-4 space-y-1.5">
                                                    <p className="text-[11px] font-bold text-[#0e7490] uppercase tracking-wider mb-1">
                                                        调研报告核心发现
                                                    </p>
                                                    {item.researchFindings.map((f, i) => (
                                                        <p
                                                            key={i}
                                                            className="text-xs text-[#334155] leading-relaxed"
                                                        >
                                                            • {f}
                                                        </p>
                                                    ))}
                                                </div>
                                            )}

                                            {renderAttachments(item.attachments)}
                                        </div>
                                    </div>

                                    <div className="px-6 sm:px-7 pb-6">
                                        <div className="rounded-2xl bg-[#f5f8ff] border border-[#0071e3]/15 p-4">
                                            <p className="text-[11px] font-bold text-[#0071e3] mb-1">
                                                ✍️ 实地调研手记
                                            </p>
                                            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                                                {item.reflection}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            )
                        }

                        /* ---------- TEMPLATE 3: AI WORK & BILINGUAL SPEECH ---------- */
                        if (item.category === 'ai-work') {
                            return (
                                <article
                                    key={item.id}
                                    className="bg-white rounded-[28px] border border-[#4f46e5]/25 shadow-sm hover:shadow-xl hover:shadow-[#4f46e5]/10 transition-all duration-300 overflow-hidden flex flex-col justify-between relative"
                                >
                                    <div className="h-1.5 w-full bg-gradient-to-r from-[#0071e3] via-[#5856d6] to-[#06b6d4]" />
                                    <div className="p-6 sm:p-7">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                            <span className="px-3 py-1 rounded-full bg-[#eef2ff] text-[#4f46e5] text-xs font-semibold">
                                                {item.tag}
                                            </span>
                                            {item.isTemplate ? (
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#f5f7fb] text-[#64748b] text-[11px] font-medium border border-black/[0.06]">
                                                    预留模版
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#eef2ff] text-[#4f46e5] text-[11px] font-semibold">
                                                    ★ 真实学生作品
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="text-lg sm:text-xl font-bold text-[#18223a] leading-snug mb-1.5">
                                            {item.title}
                                        </h2>
                                        <p className="text-xs text-[#64748b] mb-4">
                                            {item.teamName} · {item.members}
                                        </p>

                                        {renderExtraImages(item.images)}

                                        {item.promptSnippet && (
                                            <div className="rounded-2xl bg-[#f8faff] border border-[#0071e3]/15 p-3.5 mb-3.5">
                                                <p className="text-[11px] font-bold text-[#5856d6] mb-1">
                                                    ⚡ AI 提示词亮点
                                                </p>
                                                <p className="text-xs font-mono text-[#334155] leading-relaxed">
                                                    {item.promptSnippet}
                                                </p>
                                            </div>
                                        )}

                                        {item.englishHighlight && (
                                            <div className="rounded-2xl bg-gradient-to-br from-[#eef5ff] to-[#f4f1ff] border border-[#4f46e5]/20 p-4 mb-4">
                                                <p className="text-[11px] font-bold text-[#0071e3] mb-1.5">
                                                    ✨ 英文宣讲 / 作品高光摘录
                                                </p>
                                                <p className="text-sm font-medium text-[#18223a] leading-relaxed">
                                                    {item.englishHighlight}
                                                </p>
                                            </div>
                                        )}

                                        <p className="text-xs sm:text-sm text-[#4b5870] leading-relaxed">
                                            {item.summary}
                                        </p>
                                        {renderAttachments(item.attachments)}
                                    </div>

                                    <div className="px-6 sm:px-7 pb-6">
                                        <div className="rounded-2xl bg-[#f5f3ff] border border-[#5856d6]/20 p-4">
                                            <p className="text-[11px] font-bold text-[#5856d6] mb-1">
                                                💡 学生创作感悟
                                            </p>
                                            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                                                {item.reflection}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            )
                        }

                        /* ---------- TEMPLATE 4: CAREER & ENGLISH COMPETITION ---------- */
                        return (
                            <article
                                key={item.id}
                                className="bg-white rounded-[28px] border border-[#f97316]/25 shadow-sm hover:shadow-xl hover:shadow-[#f97316]/10 transition-all duration-300 overflow-hidden flex flex-col justify-between relative"
                            >
                                <div className="h-1.5 w-full bg-gradient-to-r from-[#f97316] via-[#fb7185] to-[#eab308]" />
                                <div className="p-6 sm:p-7">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                        <span className="px-3 py-1 rounded-full bg-[#fff4ed] text-[#ea580c] text-xs font-semibold border border-[#fed7aa]">
                                            🏆 {item.tag}
                                        </span>
                                        {item.isTemplate ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-[#f5f7fb] text-[#64748b] text-[11px] font-medium border border-black/[0.06]">
                                                预留模版
                                            </span>
                                        ) : (
                                            <span className="px-2.5 py-0.5 rounded-full bg-[#fff4ed] text-[#ea580c] text-[11px] font-semibold">
                                                ★ 真实参赛成长
                                            </span>
                                        )}
                                    </div>

                                    <h2 className="text-lg sm:text-xl font-bold text-[#18223a] leading-snug mb-1.5">
                                        {item.title}
                                    </h2>
                                    <p className="text-xs text-[#64748b] mb-4">
                                        {item.teamName} · {item.members}
                                    </p>

                                    {renderExtraImages(item.images)}

                                    {item.competitionName && (
                                        <div className="rounded-2xl bg-gradient-to-r from-[#fff7ed] to-[#fefce8] border border-[#fed7aa] p-4 mb-4 flex items-center gap-3">
                                            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f97316] to-[#eab308] text-white flex items-center justify-center text-lg shadow-sm flex-shrink-0">
                                                ★
                                            </span>
                                            <div>
                                                <div className="text-[11px] font-bold text-[#c2410c]">
                                                    对接赛事方向
                                                </div>
                                                <div className="text-xs sm:text-sm font-semibold text-[#18223a]">
                                                    {item.competitionName}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <p className="text-sm text-[#4b5870] leading-relaxed mb-4">
                                        {item.summary}
                                    </p>

                                    {item.mentorNote && (
                                        <p className="text-xs text-[#64748b] bg-[#f8fafc] rounded-xl px-3.5 py-2.5 border border-black/[0.05]">
                                            <strong className="text-[#18223a]">导师寄语：</strong>
                                            {item.mentorNote}
                                        </p>
                                    )}

                                    {renderAttachments(item.attachments)}
                                </div>

                                <div className="px-6 sm:px-7 pb-6">
                                    <div className="rounded-2xl bg-[#fff7ed] border border-[#fb923c]/25 p-4">
                                        <p className="text-[11px] font-bold text-[#ea580c] mb-1">
                                            🌱 备赛与成长心得
                                        </p>
                                        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                                            {item.reflection}
                                        </p>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>

                {/* Live Student Submission CTA Card */}
                <div className="rounded-3xl bg-gradient-to-r from-[#eef5ff] via-[#f5f3ff] to-[#ecfeff] border border-[#0071e3]/18 p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="max-w-2xl">
                        <span className="inline-block px-3 py-1 rounded-full bg-white text-[#5856d6] text-xs font-semibold border border-[#5856d6]/20 mb-2.5">
                            工坊成员 · 自主投稿通道已开启
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-[#18223a] mb-1.5">
                            让你的英文视频、调研照片与 AI 作品登上展厅
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4b5870] leading-relaxed">
                            使用你的学号登录「我的空间」，即可代表小组或个人提交英文短视频链接、企业调研照片、调研报告附件与创作感悟，经老师点评推荐后即可在本展厅永久展示！
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 flex-shrink-0">
                        <Link
                            href="/reform/me"
                            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 hover:opacity-95 transition-all"
                        >
                            进入「我的空间」上传作品 ›
                        </Link>
                        <Link
                            href="/assistant"
                            className="px-5 py-3 rounded-full bg-white text-[#0071e3] text-sm font-semibold border border-[#0071e3]/25 hover:bg-[#eef5ff] transition-all"
                        >
                            去 AI 助教打磨作品
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function ReformShowcasePage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#f5f9ff] flex items-center justify-center text-sm text-[#5c6a82]">
                    正在加载精彩成果展厅...
                </div>
            }
        >
            <ShowcaseGalleryInner />
        </Suspense>
    )
}
