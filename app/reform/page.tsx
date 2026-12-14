'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import ReformSubNav from '@/components/ReformSubNav'
import { HORIZONTAL_TIMELINE_STAGES, REFORM_META } from '@/lib/reform-config'

const PRACTICE_PILLARS = [
    {
        tag: '小组社媒 · 短视频',
        title: '英文短视频与账号运营',
        desc: '分组开设社媒账号，策划拍摄汝瓷主题英文短视频并持续运营',
        iconBg: 'from-[#0071e3] to-[#38bdf8]',
        cat: 'video',
    },
    {
        tag: '行走课堂 · 产业一线',
        title: '汝瓷企业实地调研',
        desc: '导师带队走进工坊与外贸一线，用脚步丈量非遗并形成调研报告',
        iconBg: 'from-[#5856d6] to-[#818cf8]',
        cat: 'research',
    },
    {
        tag: '人机协同 · AI 创作',
        title: 'AI 作品与英语宣讲',
        desc: '系统运用 AI 工具创作英文文案、双语海报与汝瓷文化宣讲作品',
        iconBg: 'from-[#0891b2] to-[#2dd4bf]',
        cat: 'ai-work',
    },
    {
        tag: '以赛促学 · 链接就业',
        title: '职规赛与赛事孵化',
        desc: '将实战成果打磨为大学生职业规划大赛与外语竞赛的硬核作品集',
        iconBg: 'from-[#f97316] to-[#fb7185]',
        cat: 'competition',
    },
]

export default function ReformOverviewPage() {
    const trackRef = useRef<HTMLDivElement>(null)
    const [activeIndex, setActiveIndex] = useState(0)

    const scrollToStage = (idx: number) => {
        const clamped = Math.max(0, Math.min(HORIZONTAL_TIMELINE_STAGES.length - 1, idx))
        setActiveIndex(clamped)
        const track = trackRef.current
        if (!track) return
        const card = track.children[clamped] as HTMLElement | undefined
        if (card) {
            track.scrollTo({
                left: Math.max(0, card.offsetLeft - 24),
                behavior: 'smooth',
            })
        }
    }

    return (
        <div className="min-h-screen bg-white text-[#1d1d1f]">
            <ReformSubNav />

            {/* 1. Youthful Apple Blue-Indigo-Cyan Hero (Clean Overview, ZERO Headcount) */}
            <section className="relative overflow-hidden border-b border-[#0071e3]/10 bg-gradient-to-b from-[#f5f9ff] via-[#ffffff] to-[#f8faff]">
                {/* Soft Luminous Apple-Style Aurora Glows */}
                <div
                    className="pointer-events-none absolute -top-24 right-[-8%] w-[520px] h-[520px] rounded-full opacity-70 blur-3xl"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(88, 86, 214, 0.22) 0%, rgba(0, 113, 227, 0.14) 48%, rgba(255,255,255,0) 75%)',
                    }}
                />
                <div
                    className="pointer-events-none absolute -bottom-28 left-[-6%] w-[480px] h-[480px] rounded-full opacity-70 blur-3xl"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(6, 182, 212, 0.22) 0%, rgba(56, 189, 248, 0.12) 52%, rgba(255,255,255,0) 75%)',
                    }}
                />

                <div className="container-custom relative z-10 py-14 sm:py-20">
                    <div className="max-w-5xl">
                        {/* Refined Location & Role Tags */}
                        <div className="inline-flex flex-wrap items-center gap-2.5 mb-6">
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 text-[#0071e3] text-xs font-semibold border border-[#0071e3]/20 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3]" />
                                {REFORM_META.school}
                            </span>
                            <span className="px-3.5 py-1 rounded-full bg-[#f3efff] text-[#5856d6] text-xs font-semibold border border-[#5856d6]/20">
                                英语教改对外展示平台 · {REFORM_META.cycle}
                            </span>
                        </div>

                        {/* Distinctive Dual-Tone & Vibrant Gradient Title */}
                        <h1 className="tracking-tight leading-[1.15] mb-6">
                            <span className="block text-4xl sm:text-6xl font-bold bg-gradient-to-r from-[#0066ff] via-[#5856d6] to-[#00b4d8] bg-clip-text text-transparent pb-1">
                                {REFORM_META.workshopName}
                            </span>
                            <span className="block text-xl sm:text-2xl lg:text-[34px] font-semibold text-[#18223a] mt-3 leading-snug">
                                基于真实汝瓷外贸网站的高职英语
                                <span className="text-[#0071e3]">“课岗对接”</span>
                                教改实践
                            </span>
                        </h1>

                        {/* Concise Overview Introduction (ZERO student count!) */}
                        <p className="text-base sm:text-lg text-[#4b5870] leading-relaxed max-w-3xl mb-9">
                            突破传统课堂边界，采用<strong className="text-[#18223a] font-semibold">“线上赋能授课 + 小组真实共创 + 平台成果展出”</strong>的新模式：依托真实汝瓷外贸英文网站{' '}
                            <a
                                href={REFORM_META.partnerSite}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#0071e3] hover:text-[#5856d6] font-semibold underline decoration-[#0071e3]/35 underline-offset-4 transition-colors"
                            >
                                originru.com
                            </a>{' '}
                            与本站 AI 教学平台，带领学生分组运营海外社媒与英文短视频、深入汝瓷企业实地调研、用 AI 创作汝瓷英文宣讲与职规赛作品，全程记录与展示高职英语课改的鲜活成长。
                        </p>

                        {/* Primary Actions */}
                        <div className="flex flex-wrap items-center gap-3.5">
                            <Link
                                href="/reform/survey"
                                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#0071e3] via-[#4f46e5] to-[#0891b2] hover:opacity-95 text-white text-sm font-semibold transition-all shadow-lg shadow-[#0071e3]/25 hover:-translate-y-0.5"
                            >
                                <span>填写学情前测问卷</span>
                                <span>›</span>
                            </Link>
                            <Link
                                href="/reform/showcase"
                                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#eef5ff] text-[#0071e3] text-sm font-semibold border border-[#0071e3]/25 shadow-sm transition-all hover:-translate-y-0.5"
                            >
                                <span>进入精彩成果展厅</span>
                                <span>›</span>
                            </Link>
                        </div>
                    </div>

                    {/* 4 Youthful Practice Pillars */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
                        {PRACTICE_PILLARS.map((item, idx) => (
                            <Link
                                key={idx}
                                href={`/reform/showcase?cat=${item.cat}`}
                                className="group bg-white/90 backdrop-blur rounded-3xl p-5 border border-[#0071e3]/12 shadow-sm hover:shadow-xl hover:shadow-[#0071e3]/10 hover:-translate-y-1 transition-all duration-300"
                            >
                                <div className="flex items-center justify-between gap-2 mb-3.5">
                                    <span
                                        className={`inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r ${item.iconBg} text-white text-[11px] font-semibold shadow-sm`}
                                    >
                                        {item.tag}
                                    </span>
                                    <span className="text-sm text-[#86868b] group-hover:text-[#0071e3] group-hover:translate-x-0.5 transition-all">
                                        ›
                                    </span>
                                </div>
                                <h2 className="text-base font-semibold text-[#18223a] group-hover:text-[#0071e3] transition-colors mb-1.5">
                                    {item.title}
                                </h2>
                                <p className="text-xs sm:text-[13px] text-[#5c6a82] leading-relaxed">
                                    {item.desc}
                                </p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* 2. Interactive Horizontal Timeline (横向时间轴呈现教改脉络与出海案例演进) */}
            <section className="py-16 sm:py-20 bg-gradient-to-b from-[#f8faff] to-white">
                <div className="container-custom">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
                        <div>
                            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#5856d6] mb-2">
                                <span>Horizontal Showcase Timeline</span>
                            </div>
                            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#18223a]">
                                教改实战演进 · 横向时间轴
                            </h2>
                            <p className="text-sm sm:text-base text-[#5c6a82] mt-2 max-w-2xl">
                                从线上开营摸底、小组英文短视频出海、企业实地调研，到 AI 创作宣讲与赛事绽放，横向滑动一览教改全貌。
                            </p>
                        </div>

                        {/* Timeline Scroll Controls */}
                        <div className="flex items-center gap-2.5 self-start md:self-auto">
                            <button
                                type="button"
                                onClick={() => scrollToStage(activeIndex - 1)}
                                disabled={activeIndex === 0}
                                aria-label="上一阶段"
                                className="w-10 h-10 rounded-full bg-white border border-[#0071e3]/20 text-[#0071e3] hover:bg-[#eef5ff] disabled:opacity-35 flex items-center justify-center shadow-sm transition-all text-lg font-semibold"
                            >
                                ‹
                            </button>
                            <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-full border border-[#0071e3]/15 shadow-sm">
                                {HORIZONTAL_TIMELINE_STAGES.map((st, idx) => (
                                    <button
                                        key={st.id}
                                        type="button"
                                        onClick={() => scrollToStage(idx)}
                                        aria-label={st.title}
                                        className={`h-2 rounded-full transition-all ${
                                            activeIndex === idx
                                                ? 'w-7 bg-gradient-to-r from-[#0071e3] to-[#5856d6]'
                                                : 'w-2 bg-[#cbd5e1] hover:bg-[#94a3b8]'
                                        }`}
                                    />
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() => scrollToStage(activeIndex + 1)}
                                disabled={activeIndex === HORIZONTAL_TIMELINE_STAGES.length - 1}
                                aria-label="下一阶段"
                                className="w-10 h-10 rounded-full bg-white border border-[#0071e3]/20 text-[#0071e3] hover:bg-[#eef5ff] disabled:opacity-35 flex items-center justify-center shadow-sm transition-all text-lg font-semibold"
                            >
                                ›
                            </button>
                        </div>
                    </div>

                    {/* Horizontal Track — Dedicated Crisp Timeline Rail Row Above Labels (Zero Text Overlap!) */}
                    <div className="relative">
                        <div
                            ref={trackRef}
                            className="flex gap-5 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory scrollbar-thin"
                        >
                            {HORIZONTAL_TIMELINE_STAGES.map((stage, idx) => {
                                const isActive = activeIndex === idx
                                const isLast = idx === HORIZONTAL_TIMELINE_STAGES.length - 1
                                return (
                                    <div
                                        key={stage.id}
                                        onClick={() => setActiveIndex(idx)}
                                        className="snap-start flex-shrink-0 w-[86vw] sm:w-[360px] lg:w-[390px] cursor-pointer group"
                                    >
                                        {/* Row 1: Pure Timeline Node + Crisp Connecting Rail (Never Crosses Text) */}
                                        <div className="flex items-center mb-3.5 pl-1">
                                            <div
                                                className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white text-xs font-bold shadow-md flex-shrink-0 transition-transform ${
                                                    isActive ? 'scale-110 ring-4 ring-[#0071e3]/15' : 'group-hover:scale-105'
                                                }`}
                                                style={{
                                                    background: `linear-gradient(135deg, ${stage.accentFrom}, ${stage.accentTo})`,
                                                }}
                                            >
                                                0{idx + 1}
                                            </div>
                                            {!isLast && (
                                                <div className="flex-1 flex items-center ml-3 -mr-3">
                                                    <div
                                                        className="h-[3px] w-full rounded-full"
                                                        style={{
                                                            background: `linear-gradient(90deg, ${stage.accentFrom}, ${stage.accentTo})`,
                                                            opacity: 0.65,
                                                        }}
                                                    />
                                                    <div
                                                        className="w-2 h-2 rounded-full flex-shrink-0 -ml-1"
                                                        style={{ backgroundColor: stage.accentTo }}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        {/* Row 2: Clean Unobstructed Stage Label */}
                                        <div className="flex items-center gap-2 mb-3 pl-1">
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-[#64748b]">
                                                {stage.step}
                                            </span>
                                            <span className="text-[#cbd5e1]">·</span>
                                            <span
                                                className="text-xs font-semibold"
                                                style={{ color: stage.accentFrom }}
                                            >
                                                {stage.badge}
                                            </span>
                                        </div>

                                        {/* Stage Card */}
                                        <div
                                            className={`h-[310px] rounded-3xl bg-white p-6 border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${
                                                isActive
                                                    ? 'border-[#0071e3]/40 shadow-xl shadow-[#0071e3]/10'
                                                    : 'border-black/[0.06] shadow-sm hover:shadow-lg hover:border-[#0071e3]/25'
                                            }`}
                                        >
                                            <div
                                                className="absolute top-0 inset-x-0 h-1.5"
                                                style={{
                                                    background: `linear-gradient(90deg, ${stage.accentFrom}, ${stage.accentTo})`,
                                                }}
                                            />

                                            <div>
                                                <h3 className="text-lg sm:text-xl font-bold text-[#18223a] leading-snug mb-1">
                                                    {stage.title}
                                                </h3>
                                                <p className="text-xs font-medium text-[#64748b] mb-3.5">
                                                    {stage.subtitle}
                                                </p>
                                                <p className="text-xs sm:text-sm text-[#4b5870] leading-relaxed">
                                                    {stage.summary}
                                                </p>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="rounded-2xl bg-[#f5f8ff] border border-[#0071e3]/12 p-3.5">
                                                    <span
                                                        className="inline-block text-[11px] font-semibold mb-1"
                                                        style={{ color: stage.accentFrom }}
                                                    >
                                                        ✦ {stage.highlightTag}
                                                    </span>
                                                    <p className="text-xs text-[#334155] leading-relaxed">
                                                        {stage.highlightText}
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between text-xs pt-0.5">
                                                    <span className="text-[#86868b]">
                                                        阶段成果持续更新中
                                                    </span>
                                                    <Link
                                                        href={`/reform/showcase?cat=${stage.showcaseCategory}`}
                                                        className="font-semibold text-[#0071e3] hover:text-[#5856d6] inline-flex items-center gap-1"
                                                    >
                                                        <span>看对应展厅</span>
                                                        <span>›</span>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Clean Closing Invitation Strip */}
                    <div className="mt-10 rounded-3xl bg-gradient-to-r from-[#eef5ff] via-[#f5f3ff] to-[#ecfeff] border border-[#0071e3]/15 p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div>
                            <p className="text-xs font-semibold text-[#5856d6] mb-1">
                                项目主持 · {REFORM_META.leader}
                            </p>
                            <h3 className="text-xl sm:text-2xl font-bold text-[#18223a]">
                                一起记录每一次跨越语言的汝瓷出海时刻
                            </h3>
                            <p className="text-xs sm:text-sm text-[#526077] mt-1">
                                指导团队：{REFORM_META.teamStructure} · 真实合作站点：{REFORM_META.partnerSiteLabel}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 flex-shrink-0">
                            <Link
                                href="/reform/showcase"
                                className="px-6 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 hover:opacity-95 transition-all"
                            >
                                浏览精彩成果 ›
                            </Link>
                            <Link
                                href="/reform/survey"
                                className="px-6 py-3 rounded-full bg-white text-[#18223a] text-sm font-semibold border border-black/[0.1] hover:border-[#0071e3] hover:text-[#0071e3] transition-all"
                            >
                                填写前测问卷
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
