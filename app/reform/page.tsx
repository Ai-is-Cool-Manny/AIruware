'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import ReformSubNav from '@/components/ReformSubNav'
import {
    REFORM_META,
    REFORM_MILESTONES,
    REFORM_TASKS,
    SAMPLE_SHOWCASE_ITEMS,
    SURVEY_DIMENSIONS,
    WEEKLY_SESSIONS,
} from '@/lib/reform-config'
import type { TaskSubmissionRecord } from '@/lib/reform-storage'

interface OverviewData {
    recruitedCount: number
    preSurveyCount: number
    submissionCount: number
    activeStudentCount: number
    dimAverages: Record<'A' | 'B' | 'C' | 'D' | 'E', number>
    featuredSubmissions: TaskSubmissionRecord[]
}

const SESSION_STATUS_META = {
    upcoming: {
        label: '即将开课',
        badge: 'bg-sky-50 text-[#0071e3] border border-sky-200',
    },
    live: {
        label: '直播中',
        badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    completed: {
        label: '已完结 · 可回看',
        badge: 'bg-slate-100 text-slate-600 border border-slate-200',
    },
    planned: {
        label: '按周推进',
        badge: 'bg-[#f5f5f7] text-[#6e6e73] border border-black/[0.06]',
    },
}

export default function ReformHubPage() {
    const [stats, setStats] = useState<OverviewData | null>(null)

    useEffect(() => {
        fetch('/api/reform/overview')
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (data) setStats(data)
            })
            .catch(() => {})
    }, [])

    const showcaseList =
        stats && stats.featuredSubmissions.length > 0
            ? stats.featuredSubmissions.map(s => ({
                  id: s.id,
                  isDemo: false,
                  studentName: `${s.name} · ${s.className}`,
                  taskCode: s.taskCode,
                  taskTitle: s.taskTitle,
                  rawDraft: s.rawDraft,
                  finalOutput: s.finalOutput,
                  teacherFeedback: s.teacherFeedback || '已入选天青出海工坊优秀实战案例。',
                  score: s.score,
              }))
            : SAMPLE_SHOWCASE_ITEMS

    return (
        <div className="min-h-screen bg-white text-[#1d1d1f]">
            <ReformSubNav />

            {/* 1. Apple Bright Porcelain Hero */}
            <section className="relative bg-[#fbfbfd] border-b border-black/[0.05] overflow-hidden">
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(circle at 80% 35%, rgba(95, 168, 170, 0.14) 0%, rgba(251, 251, 253, 0) 58%), radial-gradient(circle at 18% 82%, rgba(201, 169, 98, 0.10) 0%, rgba(251, 251, 253, 0) 52%)',
                    }}
                />
                <div className="container-custom relative z-10 py-14 lg:py-20">
                    <div className="max-w-4xl">
                        <div className="inline-flex flex-wrap items-center gap-2 mb-5">
                            <span className="px-3.5 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold border border-[#c4dfe8]">
                                {REFORM_META.projectLevel}
                            </span>
                            <span className="px-3.5 py-1 rounded-full bg-[#fdf8ec] text-[#9a7325] text-xs font-semibold border border-[#ebdcb9]">
                                {REFORM_META.school} · 周期 {REFORM_META.cycle}
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.16] text-[#1d1d1f] mb-4">
                            天青出海工坊
                            <span className="block text-[#4c879d] text-2xl sm:text-3xl lg:text-4xl mt-2 font-medium">
                                {REFORM_META.projectTitle}
                            </span>
                        </h1>

                        <p className="text-base sm:text-lg text-[#6e6e73] leading-relaxed max-w-3xl mb-8">
                            突破传统课堂时空限制，面向全校跨班招募 <strong className="text-[#1d1d1f] font-semibold">{REFORM_META.recruitedCount} 名</strong> 学生，以“每周线上实操课 + 真实汝瓷外贸网站{' '}
                            <a
                                href={REFORM_META.partnerSite}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#0071e3] hover:underline font-medium"
                            >
                                originru.com
                            </a>{' '}
                            素材演练 + 全程实证前后测追踪”模式，构建可记录、可量化、可展示的数字化教改专区。
                        </p>

                        <div className="flex flex-wrap items-center gap-3.5">
                            <Link
                                href="/reform/survey"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-all shadow-md shadow-[#0071e3]/20"
                            >
                                <span>填写学情前测问卷</span>
                                <span>›</span>
                            </Link>
                            <Link
                                href="/reform/tasks"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#f5f5f7] text-[#1d1d1f] text-sm font-medium border border-black/[0.12] transition-all"
                            >
                                <span>进入工单实战台</span>
                            </Link>
                            <Link
                                href="/reform/admin"
                                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#4c879d] hover:text-[#254b4c] transition-colors"
                            >
                                <span>教师数据后台</span>
                                <span>›</span>
                            </Link>
                        </div>
                    </div>

                    {/* Live KPI Dashboard Strip */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
                        <div className="bg-white/95 rounded-2xl p-5 border border-black/[0.06] shadow-sm">
                            <p className="text-xs font-medium text-[#6e6e73] mb-1">工坊在册学员</p>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                                    {stats?.recruitedCount ?? REFORM_META.recruitedCount}
                                </span>
                                <span className="text-xs text-[#4c879d] font-medium">名跨班学生</span>
                            </div>
                            <p className="text-[11px] text-[#86868b] mt-1.5">每周线上授课 · 平时分对接</p>
                        </div>

                        <div className="bg-white/95 rounded-2xl p-5 border border-black/[0.06] shadow-sm">
                            <p className="text-xs font-medium text-[#6e6e73] mb-1">前测问卷回收</p>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-3xl font-semibold tracking-tight text-[#0071e3]">
                                    {stats?.preSurveyCount ?? 0}
                                </span>
                                <span className="text-xs text-[#6e6e73]">
                                    / {stats?.recruitedCount ?? REFORM_META.recruitedCount} 份
                                </span>
                            </div>
                            <p className="text-[11px] text-[#86868b] mt-1.5">5 大维度学号级原始基线</p>
                        </div>

                        <div className="bg-white/95 rounded-2xl p-5 border border-black/[0.06] shadow-sm">
                            <p className="text-xs font-medium text-[#6e6e73] mb-1">实战工单提交</p>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-3xl font-semibold tracking-tight text-[#3d7d7f]">
                                    {stats?.submissionCount ?? 0}
                                </span>
                                <span className="text-xs text-[#6e6e73]">份实操记录</span>
                            </div>
                            <p className="text-[11px] text-[#86868b] mt-1.5">沉淀草稿 → Prompt → 终稿</p>
                        </div>

                        <div className="bg-white/95 rounded-2xl p-5 border border-black/[0.06] shadow-sm">
                            <p className="text-xs font-medium text-[#6e6e73] mb-1">实战任务模块</p>
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                                    {REFORM_TASKS.length}
                                </span>
                                <span className="text-xs text-[#6e6e73]">大真实工单</span>
                            </div>
                            <p className="text-[11px] text-[#86868b] mt-1.5">衔接赛事、作品集与就业追踪</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Baseline Diagnostic Preview + Project Info */}
            <section className="py-16 bg-[#f5f5f7]">
                <div className="container-custom">
                    <div className="grid lg:grid-cols-12 gap-6">
                        {/* Project Archive Card */}
                        <div className="lg:col-span-5 bg-white rounded-3xl p-7 border border-black/[0.05] shadow-sm flex flex-col justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#4c879d] mb-2">
                                    Project Profile
                                </p>
                                <h2 className="text-2xl font-semibold text-[#1d1d1f] mb-5">
                                    教改档案与组织保障
                                </h2>

                                <dl className="space-y-4 text-sm">
                                    <div className="pb-3 border-b border-black/[0.05]">
                                        <dt className="text-xs text-[#86868b] mb-1">项目负责人</dt>
                                        <dd className="font-medium text-[#1d1d1f]">{REFORM_META.leader}</dd>
                                    </div>
                                    <div className="pb-3 border-b border-black/[0.05]">
                                        <dt className="text-xs text-[#86868b] mb-1">指导团队结构</dt>
                                        <dd className="font-medium text-[#1d1d1f]">{REFORM_META.teamStructure}</dd>
                                    </div>
                                    <div className="pb-3 border-b border-black/[0.05]">
                                        <dt className="text-xs text-[#86868b] mb-1">授课与考核方式</dt>
                                        <dd className="font-medium text-[#1d1d1f]">{REFORM_META.scheduleRule}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-[#86868b] mb-1">真实外贸素材合作站点</dt>
                                        <dd className="flex items-center gap-2 mt-1">
                                            <a
                                                href={REFORM_META.partnerSite}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold hover:bg-[#dff1f5] transition-colors"
                                            >
                                                <span>Origin Ru ({REFORM_META.partnerSiteLabel})</span>
                                                <span>↗</span>
                                            </a>
                                            <Link
                                                href="/assistant"
                                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5f5f7] text-[#1d1d1f] text-xs font-medium hover:bg-black/[0.08] transition-colors"
                                            >
                                                <span>AI 助教联动</span>
                                                <span>›</span>
                                            </Link>
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        {/* Live 5-Dimension Pre-Test Baseline Monitor */}
                        <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-black/[0.05] shadow-sm flex flex-col justify-between">
                            <div>
                                <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-1.5">
                                            Empirical Baseline · 实证数据追踪
                                        </p>
                                        <h2 className="text-2xl font-semibold text-[#1d1d1f]">
                                            学情前测五维基线看板（满分 5.0）
                                        </h2>
                                    </div>
                                    <Link
                                        href="/reform/survey"
                                        className="px-4 py-1.5 rounded-full bg-[#0071e3]/10 text-[#0071e3] text-xs font-semibold hover:bg-[#0071e3]/15 transition-colors"
                                    >
                                        去填写问卷 ›
                                    </Link>
                                </div>

                                <p className="text-xs sm:text-sm text-[#6e6e73] mb-6 leading-relaxed">
                                    开营前采集全体学员的原始认知数据，明年结项时结合竞赛获奖、实习就业及行业反馈开展同量表后测配对对比，量化呈现教改真实成效。
                                </p>

                                <div className="space-y-4">
                                    {SURVEY_DIMENSIONS.map(dim => {
                                        const avg = stats?.dimAverages?.[dim.id] ?? 0
                                        const pct = Math.min(100, Math.round((avg / 5) * 100))
                                        return (
                                            <div key={dim.id}>
                                                <div className="flex items-center justify-between text-sm mb-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#f5f5f7] text-[#6e6e73]">
                                                            {dim.code}
                                                        </span>
                                                        <span className="font-medium text-[#1d1d1f]">
                                                            {dim.name}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs font-semibold text-[#1d1d1f]">
                                                        {avg > 0 ? `${avg.toFixed(2)} / 5.00` : '等待采集'}
                                                    </span>
                                                </div>
                                                <div className="h-2.5 bg-[#f2f4f7] rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full transition-all duration-700"
                                                        style={{
                                                            width: avg > 0 ? `${pct}%` : '4%',
                                                            backgroundColor: avg > 0 ? dim.color : '#d1d5db',
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-black/[0.05] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6e6e73]">
                                <span>
                                    当前有效样本：<strong className="text-[#1d1d1f]">{stats?.preSurveyCount ?? 0}</strong> 份（按学号自动防重更新）
                                </span>
                                <Link href="/reform/admin" className="text-[#0071e3] font-medium hover:underline">
                                    教师进入后台导出 Excel/SPSS 数据 ›
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Weekly Online Course Schedule */}
            <section className="py-16 bg-white">
                <div className="container-custom">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#4c879d] mb-2">
                                Weekly Online Classroom
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                                每周线上课程安排与回放
                            </h2>
                            <p className="text-sm sm:text-base text-[#6e6e73] mt-1.5">
                                每周授课 1 次，同步配套电子教材精读单元与实战工单，错过直播可随时看回放打卡。
                            </p>
                        </div>
                        <Link
                            href="/reform/tasks"
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#f5f5f7] hover:bg-black/[0.08] text-sm font-medium text-[#1d1d1f] transition-colors self-start sm:self-auto"
                        >
                            <span>查看全部 4 大实战工单</span>
                            <span>›</span>
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {WEEKLY_SESSIONS.map(session => {
                            const statusMeta = SESSION_STATUS_META[session.status]
                            return (
                                <div
                                    key={session.week}
                                    className="bg-[#fbfbfd] rounded-3xl p-6 border border-black/[0.06] hover:border-[#5fa8aa]/60 hover:shadow-md transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <span className="text-xs font-semibold text-[#4c879d]">
                                                {session.dateLabel}
                                            </span>
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${statusMeta.badge}`}
                                            >
                                                {statusMeta.label}
                                            </span>
                                        </div>

                                        <h3 className="text-base sm:text-lg font-semibold text-[#1d1d1f] leading-snug mb-2">
                                            {session.title}
                                        </h3>

                                        <p className="text-xs sm:text-sm text-[#6e6e73] leading-relaxed mb-5">
                                            {session.summary}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-black/[0.05] flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <Link
                                            href={`/course`}
                                            className="text-[#4c879d] hover:text-[#254b4c] font-medium"
                                        >
                                            配套教材 Unit {session.linkedUnit} ›
                                        </Link>
                                        {session.linkedTaskId && (
                                            <Link
                                                href={`/reform/tasks?task=${session.linkedTaskId}`}
                                                className="px-3 py-1 rounded-full bg-white border border-black/[0.08] text-[#1d1d1f] hover:border-[#0071e3] hover:text-[#0071e3] font-medium transition-colors"
                                            >
                                                去做对应工单
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* 4. Student Exemplary Outcomes Showcase Wall */}
            <section className="py-16 bg-[#f5f5f7]">
                <div className="container-custom">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-2">
                                Student Portfolio Wall
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                                学生出海文案实战案例墙
                            </h2>
                            <p className="text-sm sm:text-base text-[#6e6e73] mt-1.5">
                                直观呈现“原始草稿 → AI 提示词调优 → 专业出海英文终稿”的能力跃升过程。
                            </p>
                        </div>
                        <Link
                            href="/reform/tasks"
                            className="text-sm font-medium text-[#0071e3] hover:underline"
                        >
                            提交我的作品争取上墙 ›
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {showcaseList.map(item => (
                            <div
                                key={item.id}
                                className="bg-white rounded-3xl p-7 border border-black/[0.05] shadow-sm flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-4">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2.5 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold">
                                                {item.taskCode}
                                            </span>
                                            <span className="text-xs font-medium text-[#6e6e73]">
                                                {item.studentName}
                                            </span>
                                        </div>
                                        {item.isDemo ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-[#fdf8ec] text-[#9a7325] text-[11px] font-medium border border-[#ebdcb9]">
                                                标准示范
                                            </span>
                                        ) : item.score !== null ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                                                {item.score} 分 · 优秀案例
                                            </span>
                                        ) : null}
                                    </div>

                                    <h3 className="text-lg font-semibold text-[#1d1d1f] mb-4">
                                        {item.taskTitle}
                                    </h3>

                                    <div className="space-y-3">
                                        <div className="rounded-2xl bg-[#f8f9fa] p-4 border border-black/[0.04]">
                                            <p className="text-[11px] font-semibold text-[#86868b] uppercase tracking-wider mb-1">
                                                原始草稿（Raw Draft）
                                            </p>
                                            <p className="text-sm text-[#4a5568] leading-relaxed">
                                                {item.rawDraft}
                                            </p>
                                        </div>

                                        <div className="rounded-2xl bg-[#f2f9fa] p-4 border border-[#cce4e8]">
                                            <p className="text-[11px] font-semibold text-[#3d7d7f] uppercase tracking-wider mb-1">
                                                AI 协同出海终稿（Final Output）
                                            </p>
                                            <p className="text-sm text-[#1d1d1f] font-medium leading-relaxed whitespace-pre-line">
                                                {item.finalOutput}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-3.5 border-t border-black/[0.05] text-xs text-[#6e6e73] leading-relaxed">
                                    <strong className="text-[#1d1d1f]">导师点评：</strong>
                                    {item.teacherFeedback}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Reform Process Timeline (Full Record for Conclusion Report) */}
            <section className="py-16 bg-white">
                <div className="container-custom max-w-5xl">
                    <div className="text-center mb-12">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#4c879d] mb-2">
                            Reform Roadmap & Archive
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                            教改全过程留痕大事记
                        </h2>
                        <p className="text-sm sm:text-base text-[#6e6e73] mt-1.5">
                            从立项筹备、140 人招新前测到竞赛就业追踪，全流程公开可追溯
                        </p>
                    </div>

                    <div className="space-y-4">
                        {REFORM_MILESTONES.map((m, idx) => (
                            <div
                                key={idx}
                                className={`rounded-2xl p-5 sm:p-6 border transition-all flex flex-col sm:flex-row sm:items-start gap-4 ${
                                    m.status === 'active'
                                        ? 'bg-[#f4fafb] border-[#9cc4c5] shadow-sm'
                                        : 'bg-[#fbfbfd] border-black/[0.06]'
                                }`}
                            >
                                <div className="sm:w-40 flex-shrink-0">
                                    <span className="inline-block text-xs font-semibold text-[#4c879d] mb-1">
                                        {m.stage}
                                    </span>
                                    <div className="text-sm font-semibold text-[#1d1d1f]">
                                        {m.date}
                                    </div>
                                    <span
                                        className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                                            m.status === 'done'
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                : m.status === 'active'
                                                  ? 'bg-[#0071e3] text-white'
                                                  : 'bg-black/[0.05] text-[#6e6e73]'
                                        }`}
                                    >
                                        {m.status === 'done'
                                            ? '已完成'
                                            : m.status === 'active'
                                              ? '正在推进'
                                              : '后续计划'}
                                    </span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-base sm:text-lg font-semibold text-[#1d1d1f] mb-1.5">
                                        {m.title}
                                    </h3>
                                    <p className="text-sm text-[#6e6e73] leading-relaxed">
                                        {m.detail}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}
