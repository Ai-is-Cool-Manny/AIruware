'use client'

import Link from 'next/link'
import { useState } from 'react'
import ReformSubNav from '@/components/ReformSubNav'
import {
    ALL_QUESTION_IDS,
    SURVEY_DIMENSIONS,
    SURVEY_SCALE_LABELS,
} from '@/lib/reform-config'
import type { SurveyResponseRecord } from '@/lib/reform-storage'

export default function ReformSurveyPage() {
    const [studentId, setStudentId] = useState('')
    const [name, setName] = useState('')
    const [className, setClassName] = useState('')
    const [englishTeacher, setEnglishTeacher] = useState('')
    const [answers, setAnswers] = useState<Record<string, number>>({})
    const [openExpectation, setOpenExpectation] = useState('')
    const [openCareerThought, setOpenCareerThought] = useState('')

    const [lookupLoading, setLookupLoading] = useState(false)
    const [lookupMessage, setLookupMessage] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [submittedResult, setSubmittedResult] = useState<{
        record: SurveyResponseRecord
        isUpdate: boolean
    } | null>(null)

    const answeredCount = ALL_QUESTION_IDS.filter(id => answers[id] >= 1 && answers[id] <= 5).length
    const progressPct = Math.round((answeredCount / ALL_QUESTION_IDS.length) * 100)

    const handleLookupExisting = async () => {
        if (!studentId.trim()) {
            setLookupMessage('请先输入学号再查询历史记录')
            return
        }
        setLookupLoading(true)
        setLookupMessage('')
        try {
            const res = await fetch(
                `/api/reform/survey?studentId=${encodeURIComponent(studentId.trim())}&phase=pre`
            )
            const data = await res.json()
            if (data.found && data.record) {
                const r: SurveyResponseRecord = data.record
                setName(r.name)
                setClassName(r.className)
                setEnglishTeacher(r.englishTeacher)
                setAnswers(r.answers || {})
                setOpenExpectation(r.openExpectation || '')
                setOpenCareerThought(r.openCareerThought || '')
                setLookupMessage('已载入您此前提交的前测记录，可直接修改后重新提交。')
            } else {
                setLookupMessage('未查到该学号的历史提交，请按正常流程填写即可。')
            }
        } catch {
            setLookupMessage('查询失败，请稍后重试。')
        } finally {
            setLookupLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (!studentId.trim() || !name.trim() || !className.trim() || !englishTeacher.trim()) {
            setError('请先把第一部分的学号、姓名、专业班级和任课英语老师填写完整。')
            window.scrollTo({ top: 0, behavior: 'smooth' })
            return
        }

        if (answeredCount < ALL_QUESTION_IDS.length) {
            setError(
                `还有 ${ALL_QUESTION_IDS.length - answeredCount} 道量表题未作答，请全部选择后再提交。`
            )
            return
        }

        setSubmitting(true)
        try {
            const res = await fetch('/api/reform/survey', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phase: 'pre',
                    studentId: studentId.trim(),
                    name: name.trim(),
                    className: className.trim(),
                    englishTeacher: englishTeacher.trim(),
                    answers,
                    openExpectation,
                    openCareerThought,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                setError(data.error || '提交失败，请检查填写内容')
                return
            }
            setSubmittedResult({ record: data.record, isUpdate: Boolean(data.isUpdate) })
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } catch {
            setError('网络请求异常，请稍后重试。')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
            <ReformSubNav />

            {/* Compact Page Header */}
            <section className="bg-[#fbfbfd] border-b border-black/[0.06]">
                <div className="container-narrow py-10 sm:py-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold border border-[#c4dfe8] mb-4">
                        <span>天青出海工坊 · 原始基线采集（前测）</span>
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f] mb-3">
                        学情与认知前测调研问卷
                    </h1>
                    <p className="text-sm sm:text-base text-[#6e6e73] leading-relaxed max-w-2xl">
                        本问卷用于了解大家加入工坊前对<strong className="text-[#1d1d1f]">汝瓷英语、跨境外贸、AI 工具及未来就业</strong>的真实情况（约需 2 分钟）。问卷无对错之分，请按实际情况作答；填报学号与任课老师仅用于平时分绑定与前后测对比，研究统计全程匿名。
                    </p>
                </div>
            </section>

            <div className="container-narrow py-8 sm:py-10">
                {submittedResult ? (
                    /* Post-Submission Personal Baseline Profile Receipt */
                    <div className="bg-white rounded-3xl p-7 sm:p-10 border border-black/[0.06] shadow-sm animate-fade-in">
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 text-lg font-bold">
                                ✓
                            </span>
                            <div>
                                <h2 className="text-xl sm:text-2xl font-semibold text-[#1d1d1f]">
                                    {submittedResult.isUpdate
                                        ? '前测问卷记录已更新！'
                                        : '前测问卷提交成功！'}
                                </h2>
                                <p className="text-xs sm:text-sm text-[#6e6e73]">
                                    {submittedResult.record.name}（{submittedResult.record.className} · 学号 {submittedResult.record.studentId}）· 任课老师：{submittedResult.record.englishTeacher}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-2xl bg-[#f4fafb] border border-[#cce4e8] p-6">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4c879d]">
                                        Personal Baseline Profile
                                    </p>
                                    <h3 className="text-lg font-semibold text-[#1d1d1f]">
                                        你的入营五维初始能力画像
                                    </h3>
                                </div>
                                <div className="text-sm text-[#4c879d] font-semibold">
                                    综合基线：{submittedResult.record.overallScore.toFixed(2)} / 5.00
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                {SURVEY_DIMENSIONS.map(dim => {
                                    const score = submittedResult.record.dimensionScores[dim.id]
                                    const pct = Math.round((score / 5) * 100)
                                    return (
                                        <div key={dim.id}>
                                            <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                                                <span className="font-medium text-[#1d1d1f]">
                                                    {dim.name}
                                                </span>
                                                <span className="font-semibold text-[#1d1d1f]">
                                                    {score.toFixed(2)} 分
                                                </span>
                                            </div>
                                            <div className="h-2.5 bg-white rounded-full overflow-hidden border border-black/[0.05]">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{
                                                        width: `${pct}%`,
                                                        backgroundColor: dim.color,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            <p className="text-xs text-[#6e6e73] mt-5 leading-relaxed">
                                这份初始画像将作为你的个人成长起点留档保存。完成本学期每周线上课与实战工单后，你将看到自己清晰的能力跃升曲线！
                            </p>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                href="/reform/tasks"
                                className="px-6 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-medium transition-all"
                            >
                                查看实战工单与平时分 ›
                            </Link>
                            <Link
                                href="/reform"
                                className="px-6 py-3 rounded-full bg-[#f5f5f7] hover:bg-black/[0.08] text-[#1d1d1f] text-sm font-medium transition-all"
                            >
                                返回教改专区首页
                            </Link>
                            <button
                                type="button"
                                onClick={() => setSubmittedResult(null)}
                                className="px-4 py-3 text-xs sm:text-sm text-[#6e6e73] hover:text-[#1d1d1f]"
                            >
                                返回修改填写内容
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Sticky Progress Bar */}
                        <div className="bg-white/95 backdrop-blur rounded-2xl px-5 py-3.5 border border-black/[0.06] shadow-sm flex items-center justify-between gap-4">
                            <div className="text-xs sm:text-sm font-medium text-[#1d1d1f] whitespace-nowrap">
                                量表进度：<span className="text-[#0071e3] font-semibold">{answeredCount}</span> / {ALL_QUESTION_IDS.length} 题
                            </div>
                            <div className="flex-1 h-2 bg-[#f2f4f7] rounded-full overflow-hidden max-w-md">
                                <div
                                    className="h-full bg-gradient-to-r from-[#5fa8aa] to-[#0071e3] rounded-full transition-all duration-300"
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                            <span className="text-xs font-semibold text-[#6e6e73] w-10 text-right">
                                {progressPct}%
                            </span>
                        </div>

                        {error && (
                            <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-3.5 text-sm text-red-700 font-medium">
                                {error}
                            </div>
                        )}

                        {/* Part 1: Student Identity Binding */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                <div>
                                    <span className="text-xs font-semibold text-[#4c879d] uppercase tracking-wider">
                                        Part 1 · Identity
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-semibold text-[#1d1d1f]">
                                        一、基本学籍信息（用于平时分绑定与前后测配对）
                                    </h2>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        学号 <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={studentId}
                                            onChange={e => setStudentId(e.target.value)}
                                            placeholder="请输入完整学号"
                                            className="flex-1 rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={handleLookupExisting}
                                            disabled={lookupLoading}
                                            className="px-3.5 py-2.5 rounded-xl bg-[#f5f5f7] hover:bg-black/[0.08] text-xs font-medium text-[#1d1d1f] whitespace-nowrap transition-colors"
                                        >
                                            {lookupLoading ? '查询中...' : '读取已填'}
                                        </button>
                                    </div>
                                    {lookupMessage && (
                                        <p className="text-[11px] text-[#4c879d] mt-1.5">
                                            {lookupMessage}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        真实姓名 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="例：张三"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        专业与班级 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={className}
                                        onChange={e => setClassName(e.target.value)}
                                        placeholder="例：25电商1班"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        本学期任课英语老师 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={englishTeacher}
                                        onChange={e => setEnglishTeacher(e.target.value)}
                                        placeholder="填写您当前英语任课教师姓名（便于核算平时分）"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Part 2: 5 Academic Dimensions (15 Likert items) */}
                        {SURVEY_DIMENSIONS.map((dim, dimIdx) => (
                            <div
                                key={dim.id}
                                className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm"
                            >
                                <div className="mb-6">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <span
                                            className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white"
                                            style={{ backgroundColor: dim.color }}
                                        >
                                            维度 {dim.id}
                                        </span>
                                        <span className="text-xs text-[#86868b]">
                                            {dimIdx * 3 + 1} – {dimIdx * 3 + 3} 题
                                        </span>
                                    </div>
                                    <h2 className="text-lg sm:text-xl font-semibold text-[#1d1d1f]">
                                        {dim.name}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[#6e6e73] mt-1">
                                        {dim.description}
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    {dim.questions.map((q, qIdx) => {
                                        const globalNumber = dimIdx * 3 + qIdx + 1
                                        const selected = answers[q.id]
                                        return (
                                            <div
                                                key={q.id}
                                                className="pb-5 last:pb-0 border-b last:border-b-0 border-black/[0.05]"
                                            >
                                                <p className="text-sm sm:text-[15px] font-medium text-[#1d1d1f] leading-relaxed mb-3.5">
                                                    <span className="inline-block text-[#4c879d] font-semibold mr-1.5">
                                                        Q{globalNumber}.
                                                    </span>
                                                    {q.text}
                                                </p>

                                                <div className="grid grid-cols-5 gap-2">
                                                    {SURVEY_SCALE_LABELS.map(opt => {
                                                        const active = selected === opt.value
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                onClick={() =>
                                                                    setAnswers(prev => ({
                                                                        ...prev,
                                                                        [q.id]: opt.value,
                                                                    }))
                                                                }
                                                                className={`py-2.5 px-1.5 rounded-xl border text-center transition-all ${
                                                                    active
                                                                        ? 'bg-[#0071e3] text-white border-[#0071e3] shadow-sm'
                                                                        : 'bg-[#fbfbfd] text-[#1d1d1f] border-black/[0.08] hover:border-[#0071e3]/50 hover:bg-[#f0f7ff]'
                                                                }`}
                                                            >
                                                                <div className="text-sm font-semibold">
                                                                    {opt.value}
                                                                </div>
                                                                <div
                                                                    className={`text-[10px] sm:text-[11px] mt-0.5 leading-tight ${
                                                                        active
                                                                            ? 'text-white/90'
                                                                            : 'text-[#6e6e73]'
                                                                    }`}
                                                                >
                                                                    {opt.label}
                                                                </div>
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}

                        {/* Part 3: 2 Open-Ended Qualitative Questions */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm">
                            <span className="text-xs font-semibold text-[#4c879d] uppercase tracking-wider">
                                Part 3 · Open Reflections
                            </span>
                            <h2 className="text-lg sm:text-xl font-semibold text-[#1d1d1f] mt-1 mb-5">
                                开放简答（选填，欢迎畅所欲言）
                            </h2>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-[#1d1d1f] mb-2">
                                        Q16. 加入「天青出海工坊」，你最想收获什么？目前学英语最大的困扰是什么？
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={openExpectation}
                                        onChange={e => setOpenExpectation(e.target.value)}
                                        placeholder="例：平时记不住单词不敢写长英文，希望能学会用 AI 写出像样的外贸文案，顺便拿比赛奖项..."
                                        className="w-full rounded-2xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-sm text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1d1d1f] mb-2">
                                        Q17. 关于未来毕业实习或就业方向，你目前有哪些思考或期待？
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={openCareerThought}
                                        onChange={e => setOpenCareerThought(e.target.value)}
                                        placeholder="例：想了解跨境电商运营、海外社媒推广，或者结合本土特色产业做新媒体..."
                                        className="w-full rounded-2xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-sm text-[#1d1d1f] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit Bar */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm">
                            <p className="text-xs sm:text-sm text-[#6e6e73]">
                                提交后将自动生成您的<strong className="text-[#1d1d1f]">五维初始能力画像</strong>，并计入平时分实践档案。
                            </p>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 transition-all"
                            >
                                {submitting ? '正在保存问卷...' : '提交学情前测问卷'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}
