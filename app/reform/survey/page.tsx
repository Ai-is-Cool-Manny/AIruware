'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import ReformSubNav from '@/components/ReformSubNav'
import {
    ALL_QUESTION_IDS,
    SURVEY_DIMENSIONS,
    SURVEY_SCALE_LABELS,
} from '@/lib/reform-config'
import type { PublicStudentUser, SurveyResponseRecord } from '@/lib/reform-storage'

export default function ReformSurveyPage() {
    const [currentUser, setCurrentUser] = useState<PublicStudentUser | null>(null)
    const [studentId, setStudentId] = useState('')
    const [name, setName] = useState('')
    const [className, setClassName] = useState('')
    const [englishTeacher, setEnglishTeacher] = useState('')
    const [teamName, setTeamName] = useState('')
    const [answers, setAnswers] = useState<Record<string, number>>({})
    const [openExpectation, setOpenExpectation] = useState('')
    const [openCareerThought, setOpenCareerThought] = useState('')

    // Optional 1-step account password setup right inside the survey
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [knownHasAccount, setKnownHasAccount] = useState(false)

    const [lookupLoading, setLookupLoading] = useState(false)
    const [lookupMessage, setLookupMessage] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [submittedResult, setSubmittedResult] = useState<{
        record: SurveyResponseRecord
        isUpdate: boolean
        accountCreated: boolean
        accountAlreadyExists: boolean
    } | null>(null)

    useEffect(() => {
        fetch('/api/reform/auth/me', { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : { user: null }))
            .then(data => {
                if (data?.user) {
                    const u: PublicStudentUser = data.user
                    setCurrentUser(u)
                    setStudentId(u.studentId)
                    setName(u.name)
                    setClassName(u.className)
                    setEnglishTeacher(u.englishTeacher)
                    setTeamName(u.teamName || '')
                    setKnownHasAccount(true)
                }
            })
            .catch(() => {})
    }, [])

    const answeredCount = ALL_QUESTION_IDS.filter(
        id => answers[id] >= 1 && answers[id] <= 5
    ).length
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
            setKnownHasAccount(Boolean(data.hasAccount))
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
                setLookupMessage('未查到该学号的历史提交，按正常流程填写即可。')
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

        if (!currentUser && !knownHasAccount && password) {
            if (password.length < 6) {
                setError('设置的个人空间登录密码至少需要 6 位字符。')
                return
            }
            if (password !== confirmPassword) {
                setError('两次输入的登录密码不一致，请核对后再提交。')
                return
            }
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
                    teamName: teamName.trim(),
                    password: !currentUser && !knownHasAccount ? password : '',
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
            if (data.accountCreated) {
                setCurrentUser(data.user || null)
                setKnownHasAccount(true)
                window.dispatchEvent(new Event('reform-auth-changed'))
            }
            setSubmittedResult({
                record: data.record,
                isUpdate: Boolean(data.isUpdate),
                accountCreated: Boolean(data.accountCreated),
                accountAlreadyExists: Boolean(data.accountAlreadyExists),
            })
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } catch {
            setError('网络请求异常，请稍后重试。')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f4f8ff] via-[#f8faff] to-[#f4f6fb] text-[#18223a]">
            <ReformSubNav />

            {/* Youthful Apple Blue-Indigo-Cyan Survey Header */}
            <section className="relative bg-gradient-to-r from-[#eef5ff] via-white to-[#f3efff] border-b border-[#0071e3]/12 overflow-hidden">
                <div
                    className="pointer-events-none absolute -top-20 right-0 w-[380px] h-[380px] rounded-full opacity-55 blur-3xl"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(88, 86, 214, 0.22) 0%, rgba(6, 182, 212, 0.14) 55%, rgba(255,255,255,0) 75%)',
                    }}
                />
                <div className="container-narrow relative z-10 py-10 sm:py-12">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-xs font-semibold shadow-sm mb-4">
                        <span>天青出海工坊 · 原始基线前测</span>
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#18223a] mb-3">
                        学情与认知前测调研问卷
                    </h1>
                    <p className="text-sm sm:text-base text-[#4b5870] leading-relaxed max-w-2xl">
                        本问卷用于了解大家加入工坊前在
                        <strong className="text-[#0071e3] font-semibold">
                            汝瓷英文认知、社媒短视频与外贸、AI 创作、团队实践及未来就业规划
                        </strong>
                        方面的真实起点（约需 2 分钟）。文末可顺手设置个人空间密码，一步开通后期作品与作业上传账号！
                    </p>
                </div>
            </section>

            <div className="container-narrow py-8 sm:py-10">
                {submittedResult ? (
                    /* Post-Submission Vibrant Personal Baseline Receipt */
                    <div className="bg-white rounded-3xl p-7 sm:p-10 border border-[#0071e3]/15 shadow-lg shadow-[#0071e3]/5 animate-fade-in">
                        <div className="flex flex-wrap items-center gap-3.5 mb-5">
                            <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0071e3] to-[#06b6d4] text-white text-lg font-bold shadow-md">
                                ✓
                            </span>
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold text-[#18223a]">
                                    {submittedResult.isUpdate
                                        ? '前测问卷记录已更新！'
                                        : '前测问卷提交成功！'}
                                </h2>
                                <p className="text-xs sm:text-sm text-[#5c6a82]">
                                    {submittedResult.record.name}（{submittedResult.record.className}{' '}
                                    · 学号 {submittedResult.record.studentId}）· 任课老师：
                                    {submittedResult.record.englishTeacher}
                                </p>
                            </div>
                        </div>

                        {submittedResult.accountCreated && (
                            <div className="mb-6 rounded-2xl bg-gradient-to-r from-emerald-50 to-[#eef6ff] border border-emerald-200 px-5 py-4 text-xs sm:text-sm text-emerald-800 flex flex-wrap items-center justify-between gap-3">
                                <span>
                                    🎉 <strong>个人空间已同步开通并自动登录！</strong>{' '}
                                    以后用学号 <strong>{submittedResult.record.studentId}</strong> +
                                    你刚设置的密码，随时可登录上传小组作品与作业。
                                </span>
                                <Link
                                    href="/reform/me"
                                    className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                                >
                                    立即进入我的空间 ›
                                </Link>
                            </div>
                        )}

                        <div className="mt-4 rounded-3xl bg-gradient-to-br from-[#f3f8ff] via-white to-[#f5f3ff] border border-[#0071e3]/15 p-6">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5856d6]">
                                        Personal Baseline Profile
                                    </p>
                                    <h3 className="text-lg font-bold text-[#18223a]">
                                        你的入营五维初始成长画像
                                    </h3>
                                </div>
                                <div className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-xs font-semibold">
                                    综合基线：{submittedResult.record.overallScore.toFixed(2)} / 5.00
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                {SURVEY_DIMENSIONS.map(dim => {
                                    const score = submittedResult.record.dimensionScores[dim.id]
                                    const pct = Math.round((score / 5) * 100)
                                    return (
                                        <div key={dim.id}>
                                            <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                                                <span className="font-semibold text-[#18223a]">
                                                    {dim.name}
                                                </span>
                                                <span
                                                    className="font-bold"
                                                    style={{ color: dim.color }}
                                                >
                                                    {score.toFixed(2)} 分
                                                </span>
                                            </div>
                                            <div className="h-2.5 bg-[#eef2f7] rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full bg-gradient-to-r ${dim.gradient}`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            <p className="text-xs text-[#5c6a82] mt-5 leading-relaxed">
                                这份初始画像已安全存入云端档案。等后期你拍出英文短视频、完成企业实地调研并做出自己的 AI 作品后，随时可在「我的空间」回看对比！
                            </p>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            {submittedResult.accountCreated || currentUser ? (
                                <Link
                                    href="/reform/me"
                                    className="px-6 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 transition-all"
                                >
                                    进入我的空间上传作品 ›
                                </Link>
                            ) : (
                                <Link
                                    href={`/reform/login?tab=register&studentId=${encodeURIComponent(submittedResult.record.studentId)}`}
                                    className="px-6 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 transition-all"
                                >
                                    去设置密码开通我的空间 ›
                                </Link>
                            )}
                            <Link
                                href="/reform/showcase"
                                className="px-6 py-3 rounded-full bg-[#eef5ff] hover:bg-[#e1eeff] text-[#0071e3] text-sm font-semibold transition-all"
                            >
                                看看精彩成果展厅 ›
                            </Link>
                            <button
                                type="button"
                                onClick={() => setSubmittedResult(null)}
                                className="px-4 py-3 text-xs sm:text-sm text-[#5c6a82] hover:text-[#18223a]"
                            >
                                返回修改填写内容
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {currentUser && (
                            <div className="rounded-2xl bg-[#eef6ff] border border-[#0071e3]/20 px-5 py-3 text-xs sm:text-sm text-[#005bb5] flex flex-wrap items-center justify-between gap-2">
                                <span>
                                    已登录为 <strong>{currentUser.name}</strong>（学号{' '}
                                    {currentUser.studentId}），已自动带入你的学籍信息。
                                </span>
                                <Link
                                    href="/reform/me"
                                    className="font-semibold underline hover:text-[#5856d6]"
                                >
                                    返回我的空间 ›
                                </Link>
                            </div>
                        )}

                        {/* Sticky Vibrant Progress Bar */}
                        <div className="bg-white/95 backdrop-blur rounded-2xl px-5 py-3.5 border border-[#0071e3]/15 shadow-sm flex items-center justify-between gap-4">
                            <div className="text-xs sm:text-sm font-semibold text-[#18223a] whitespace-nowrap">
                                量表进度：
                                <span className="text-[#0071e3]">{answeredCount}</span> /{' '}
                                {ALL_QUESTION_IDS.length} 题
                            </div>
                            <div className="flex-1 h-2.5 bg-[#eef2f8] rounded-full overflow-hidden max-w-md">
                                <div
                                    className="h-full bg-gradient-to-r from-[#0071e3] via-[#5856d6] to-[#06b6d4] rounded-full transition-all duration-300"
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                            <span className="text-xs font-bold text-[#5856d6] w-10 text-right">
                                {progressPct}%
                            </span>
                        </div>

                        {error && (
                            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-5 py-3.5 text-sm text-rose-700 font-medium">
                                {error}
                            </div>
                        )}

                        {/* Part 1: Student Identity Binding */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0071e3]/12 shadow-sm">
                            <div className="mb-6">
                                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#eef5ff] text-[#0071e3] text-[11px] font-semibold mb-1.5">
                                    Part 1 · 成员身份绑定
                                </span>
                                <h2 className="text-lg sm:text-xl font-bold text-[#18223a]">
                                    一、基本学籍信息（用于平时分对接与后期成长追踪）
                                </h2>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                        学号 <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={studentId}
                                            onChange={e => setStudentId(e.target.value)}
                                            readOnly={Boolean(currentUser)}
                                            placeholder="请输入完整学号"
                                            className={`flex-1 rounded-xl border border-[#0071e3]/20 px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] transition-all ${
                                                currentUser
                                                    ? 'bg-[#f1f5f9] cursor-not-allowed'
                                                    : 'bg-[#f8fbff] focus:bg-white'
                                            }`}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={handleLookupExisting}
                                            disabled={lookupLoading}
                                            className="px-3.5 py-2.5 rounded-xl bg-[#eef5ff] hover:bg-[#dfeaff] text-xs font-semibold text-[#0071e3] whitespace-nowrap transition-colors"
                                        >
                                            {lookupLoading ? '查询中...' : '读取已填'}
                                        </button>
                                    </div>
                                    {lookupMessage && (
                                        <p className="text-[11px] text-[#5856d6] mt-1.5">
                                            {lookupMessage}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                        真实姓名 <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="例：张三"
                                        className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                        专业与班级 <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={className}
                                        onChange={e => setClassName(e.target.value)}
                                        placeholder="例：25电商1班"
                                        className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                        本学期任课英语老师 <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={englishTeacher}
                                        onChange={e => setEnglishTeacher(e.target.value)}
                                        placeholder="填写您当前英语任课教师姓名（便于平时分对接）"
                                        className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Part 2: 5 Updated Dimensions (15 Likert items) */}
                        {SURVEY_DIMENSIONS.map((dim, dimIdx) => (
                            <div
                                key={dim.id}
                                className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm relative overflow-hidden"
                            >
                                <div
                                    className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${dim.gradient}`}
                                />
                                <div className="mb-6">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <span
                                            className={`px-3 py-0.5 rounded-full text-[11px] font-semibold text-white bg-gradient-to-r ${dim.gradient}`}
                                        >
                                            维度 {dim.id}
                                        </span>
                                        <span className="text-xs text-[#64748b]">
                                            第 {dimIdx * 3 + 1} – {dimIdx * 3 + 3} 题
                                        </span>
                                    </div>
                                    <h2 className="text-lg sm:text-xl font-bold text-[#18223a]">
                                        {dim.name}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[#5c6a82] mt-1">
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
                                                <p className="text-sm sm:text-[15px] font-medium text-[#18223a] leading-relaxed mb-3.5">
                                                    <span
                                                        className="inline-block font-bold mr-1.5"
                                                        style={{ color: dim.color }}
                                                    >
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
                                                                className={`py-2.5 px-1.5 rounded-2xl border text-center transition-all ${
                                                                    active
                                                                        ? `bg-gradient-to-r ${dim.gradient} text-white border-transparent shadow-md`
                                                                        : 'bg-[#f8fbff] text-[#18223a] border-[#0071e3]/12 hover:border-[#0071e3]/45 hover:bg-[#eef5ff]'
                                                                }`}
                                                            >
                                                                <div className="text-sm font-bold">
                                                                    {opt.value}
                                                                </div>
                                                                <div
                                                                    className={`text-[10px] sm:text-[11px] mt-0.5 leading-tight ${
                                                                        active
                                                                            ? 'text-white/95'
                                                                            : 'text-[#5c6a82]'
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

                        {/* Part 3: 2 Open Reflections */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0071e3]/12 shadow-sm">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#f3efff] text-[#5856d6] text-[11px] font-semibold mb-1.5">
                                Part 3 · 开放简答（选填）
                            </span>
                            <h2 className="text-lg sm:text-xl font-bold text-[#18223a] mb-5">
                                说说你的想法与期待
                            </h2>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-[#18223a] mb-2">
                                        Q16. 加入「天青出海工坊」，你最想尝试哪类实践（如英文短视频、企业调研、AI 汝瓷宣讲、备战职规赛等）？目前学英语最大的困扰是什么？
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={openExpectation}
                                        onChange={e => setOpenExpectation(e.target.value)}
                                        placeholder="例：想和同学组队运营社媒账号、拍英文短视频，顺便一起去汝瓷企业调研看看，希望克服开口怕说错的心理..."
                                        className="w-full rounded-2xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#18223a] mb-2">
                                        Q17. 关于未来毕业实习或就业方向，你目前有哪些思考或期待？
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={openCareerThought}
                                        onChange={e => setOpenCareerThought(e.target.value)}
                                        placeholder="例：对跨境电商、新媒体运营、非遗文创推广感兴趣，希望能攒下拿得出手的作品集..."
                                        className="w-full rounded-2xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Part 4: Seamless 1-Step Personal Space Activation (Only when not logged in & no account yet) */}
                        {!currentUser && !knownHasAccount && (
                            <div className="bg-gradient-to-br from-[#eef6ff] via-white to-[#f5f3ff] rounded-3xl p-6 sm:p-8 border border-[#0071e3]/25 shadow-sm">
                                <span className="inline-block px-3 py-0.5 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-[11px] font-semibold mb-2">
                                    Part 4 · 顺手开通个人空间（强烈推荐）
                                </span>
                                <h2 className="text-lg sm:text-xl font-bold text-[#18223a] mb-1.5">
                                    设置你的「我的空间」登录密码
                                </h2>
                                <p className="text-xs sm:text-sm text-[#5c6a82] mb-5 leading-relaxed">
                                    设置密码后，提交问卷即自动用你的学号开通并登录个人空间，后期可直接上传英文短视频链接、调研照片与报告附件、AI 宣讲作品。（如暂不设置可留空，后期也可随时激活）
                                </p>

                                <div className="grid sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            设置登录密码（至少 6 位）
                                        </label>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="例：6 位以上数字或字母"
                                            className="w-full rounded-xl border border-[#0071e3]/25 bg-white px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            确认登录密码
                                        </label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={e => setConfirmPassword(e.target.value)}
                                            placeholder="再次输入密码"
                                            className="w-full rounded-xl border border-[#0071e3]/25 bg-white px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            所属实践小组（选填）
                                        </label>
                                        <input
                                            type="text"
                                            value={teamName}
                                            onChange={e => setTeamName(e.target.value)}
                                            placeholder="还没分组可留空"
                                            className="w-full rounded-xl border border-[#0071e3]/25 bg-white px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3]"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Submit Bar */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-[#0071e3]/15 shadow-sm">
                            <p className="text-xs sm:text-sm text-[#5c6a82]">
                                提交后将自动生成你的
                                <strong className="text-[#0071e3]">五维初始成长画像</strong>
                                {password && !currentUser && !knownHasAccount
                                    ? '，并同步开通你的「我的空间」账号。'
                                    : '，数据实时同步云端留档。'}
                            </p>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-[#0071e3] via-[#4f46e5] to-[#0891b2] hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-[#0071e3]/25 transition-all"
                            >
                                {submitting
                                    ? '正在保存...'
                                    : password && !currentUser && !knownHasAccount
                                      ? '提交前测并开通我的空间'
                                      : '提交学情前测问卷'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}
