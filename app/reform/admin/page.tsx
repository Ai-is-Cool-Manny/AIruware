'use client'

import { useState } from 'react'
import ReformSubNav from '@/components/ReformSubNav'
import {
    SHOWCASE_CATEGORIES,
    SURVEY_DIMENSIONS,
    type ShowcaseCategory,
} from '@/lib/reform-config'
import type {
    PublicStudentUser,
    StudentScoreRow,
    StudentWorkRecord,
    SurveyResponseRecord,
} from '@/lib/reform-storage'

interface AdminPayload {
    overview: {
        preSurveyCount: number
        userCount: number
        workCount: number
        publishedWorkCount: number
        activeStudentCount: number
        dimAverages: Record<'A' | 'B' | 'C' | 'D' | 'E', number>
        storageMode: string
    }
    surveys: SurveyResponseRecord[]
    works: StudentWorkRecord[]
    users: PublicStudentUser[]
    summaryRows: StudentScoreRow[]
    teacherCounts: Record<string, number>
    classCounts: Record<string, number>
}

const CATEGORY_LABEL: Record<ShowcaseCategory, string> = {
    video: '英文短视频 · 社媒运营',
    research: '企业实地调研',
    'ai-work': 'AI 作品与汝瓷宣讲',
    competition: '职规赛与赛事风采',
}

function formatSize(bytes: number): string {
    if (!bytes) return ''
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function ReformAdminPage() {
    const [passcode, setPasscode] = useState('')
    const [authedPass, setAuthedPass] = useState('')
    const [authError, setAuthError] = useState('')
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<AdminPayload | null>(null)
    const [tab, setTab] = useState<'surveys' | 'works' | 'scores' | 'accounts'>('works')

    // Filters & grading drafts
    const [catFilter, setCatFilter] = useState<'all' | ShowcaseCategory>('all')
    const [pubFilter, setPubFilter] = useState<'all' | 'published' | 'pending'>('all')
    const [teacherFilter, setTeacherFilter] = useState('')
    const [accountSearch, setAccountSearch] = useState('')

    const [gradeDrafts, setGradeDrafts] = useState<
        Record<string, { score: string; feedback: string; published: boolean }>
    >({})
    const [savingId, setSavingId] = useState('')
    const [resettingSid, setResettingSid] = useState('')
    const [notice, setNotice] = useState('')

    const fetchAdminData = async (pass: string) => {
        setLoading(true)
        setAuthError('')
        try {
            const res = await fetch('/api/reform/admin', {
                headers: { 'x-reform-admin-pass': pass },
                cache: 'no-store',
            })
            const json = await res.json()
            if (!res.ok) {
                setAuthError(json.error || '口令验证失败')
                return false
            }
            setData(json)
            setAuthedPass(pass)
            const drafts: Record<
                string,
                { score: string; feedback: string; published: boolean }
            > = {}
            for (const w of (json.works || []) as StudentWorkRecord[]) {
                drafts[w.id] = {
                    score: w.score !== null ? String(w.score) : '',
                    feedback: w.teacherFeedback || '',
                    published: Boolean(w.published),
                }
            }
            setGradeDrafts(drafts)
            return true
        } catch {
            setAuthError('加载后台数据失败，请重试')
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        await fetchAdminData(passcode.trim())
    }

    const handleSaveGrade = async (workId: string) => {
        const draft = gradeDrafts[workId]
        if (!draft) return
        setSavingId(workId)
        setNotice('')
        try {
            const res = await fetch('/api/reform/admin', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-reform-admin-pass': authedPass,
                },
                body: JSON.stringify({
                    id: workId,
                    score: draft.score === '' ? null : Number(draft.score),
                    teacherFeedback: draft.feedback,
                    published: draft.published,
                }),
            })
            if (res.ok) {
                setNotice(
                    draft.published
                        ? '✅ 已保存批改，并同步推送到「精彩成果」展厅！'
                        : '✅ 批改已保存！'
                )
                await fetchAdminData(authedPass)
                setTimeout(() => setNotice(''), 3500)
            }
        } finally {
            setSavingId('')
        }
    }

    const handleResetPassword = async (row: StudentScoreRow) => {
        if (
            !window.confirm(
                `确定要将 ${row.name}（学号 ${row.studentId}）的个人空间密码重置为 123456 吗？`
            )
        ) {
            return
        }
        setResettingSid(row.studentId)
        setNotice('')
        try {
            const res = await fetch('/api/reform/admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-reform-admin-pass': authedPass,
                },
                body: JSON.stringify({
                    action: 'reset_password',
                    studentId: row.studentId,
                    newPassword: '123456',
                }),
            })
            const json = await res.json()
            if (res.ok) {
                setNotice(
                    `🔑 已为 ${row.name}（学号 ${row.studentId}）重置密码为：${json.temporaryPassword}（请告知学生登录后自行修改）`
                )
                await fetchAdminData(authedPass)
            } else {
                setNotice(`⚠️ 重置失败：${json.error || '未知错误'}`)
            }
        } finally {
            setResettingSid('')
        }
    }

    const handleExportCsv = (type: 'surveys' | 'works' | 'scores') => {
        const params = new URLSearchParams({
            export: type,
            pass: authedPass,
        })
        if (type === 'scores' && teacherFilter.trim()) {
            params.set('teacher', teacherFilter.trim())
        }
        if (type === 'works' && catFilter !== 'all') {
            params.set('category', catFilter)
        }
        window.open(`/api/reform/admin?${params.toString()}`, '_blank')
    }

    const filteredWorks = (data?.works || []).filter(w => {
        if (catFilter !== 'all' && w.category !== catFilter) return false
        if (pubFilter === 'published' && !w.published) return false
        if (pubFilter === 'pending' && (w.published || w.score !== null)) return false
        return true
    })

    const filteredScoreRows = (data?.summaryRows || []).filter(r =>
        teacherFilter.trim() ? r.englishTeacher.includes(teacherFilter.trim()) : true
    )

    const filteredAccountRows = (data?.summaryRows || []).filter(r => {
        const q = accountSearch.trim().toLowerCase()
        if (!q) return true
        return (
            r.studentId.toLowerCase().includes(q) ||
            r.name.toLowerCase().includes(q) ||
            r.className.toLowerCase().includes(q) ||
            r.teamName.toLowerCase().includes(q) ||
            r.englishTeacher.toLowerCase().includes(q)
        )
    })

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f4f8ff] via-[#fafcff] to-[#f4f6fb] text-[#18223a]">
            <ReformSubNav />

            <div className="container-custom py-10">
                {!data ? (
                    <div className="max-w-md mx-auto bg-white rounded-[28px] p-8 border border-[#0071e3]/15 shadow-lg mt-8">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#eef5ff] text-[#0071e3] text-xs font-semibold mb-3">
                            Teacher Dashboard · Private
                        </span>
                        <h1 className="text-2xl font-bold text-[#18223a] mb-2">
                            教改数据与作品管理后台
                        </h1>
                        <p className="text-xs sm:text-sm text-[#5c6a82] leading-relaxed mb-6">
                            供项目负责人查阅收集的学生作品与附件、一键推荐上墙、管理成员账号及导出前测与平时分汇总表。
                        </p>

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                    教师管理口令
                                </label>
                                <input
                                    type="password"
                                    value={passcode}
                                    onChange={e => setPasscode(e.target.value)}
                                    placeholder="请输入管理口令"
                                    className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                    required
                                />
                            </div>

                            {authError && (
                                <p className="text-xs text-rose-600 font-semibold">{authError}</p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] hover:opacity-95 text-white text-sm font-semibold shadow-md transition-all"
                            >
                                {loading ? '正在验证...' : '进入教师后台'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Top Admin Header */}
                        <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-[#0071e3]/15 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#5856d6] mb-1">
                                    Tianqing Global Workshop · Teacher Control Center
                                </p>
                                <h1 className="text-2xl font-bold text-[#18223a]">
                                    天青出海工坊 · 教改成果与数据管理后台
                                </h1>
                                <p className="text-xs sm:text-sm text-[#5c6a82] mt-1.5">
                                    前测回收 <strong className="text-[#0071e3]">{data.overview.preSurveyCount}</strong> 份 · 已开通账号{' '}
                                    <strong className="text-[#5856d6]">{data.overview.userCount}</strong> 人 · 学生作品{' '}
                                    <strong className="text-[#0891b2]">{data.overview.workCount}</strong> 份（已上墙{' '}
                                    <strong className="text-[#f97316]">{data.overview.publishedWorkCount}</strong> 份）
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleExportCsv('surveys')}
                                    className="px-4 py-2 rounded-full bg-[#eef5ff] hover:bg-[#dfeaff] text-[#0071e3] text-xs font-semibold transition-colors"
                                >
                                    导出前测 CSV (SPSS)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExportCsv('works')}
                                    className="px-4 py-2 rounded-full bg-[#f3efff] hover:bg-[#e7e0ff] text-[#5856d6] text-xs font-semibold transition-colors"
                                >
                                    导出全部作品 CSV
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExportCsv('scores')}
                                    className="px-4 py-2 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition-all"
                                >
                                    导出教研组平时分 CSV
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fetchAdminData(authedPass)}
                                    className="px-3.5 py-2 rounded-full bg-[#f1f5f9] hover:bg-[#e2e8f0] text-xs font-semibold text-[#18223a]"
                                >
                                    刷新
                                </button>
                            </div>
                        </div>

                        {/* 4 Navigation Tabs */}
                        <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-[#0071e3]/15 shadow-sm w-fit">
                            {[
                                {
                                    id: 'works',
                                    label: `作品收集与上墙 (${data.works.length})`,
                                },
                                {
                                    id: 'surveys',
                                    label: `学情前测统计 (${data.surveys.length})`,
                                },
                                {
                                    id: 'scores',
                                    label: `教研组平时分 (${data.summaryRows.length})`,
                                },
                                {
                                    id: 'accounts',
                                    label: `成员账号管理 (${data.summaryRows.length})`,
                                },
                            ].map(t => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() =>
                                        setTab(
                                            t.id as
                                                | 'surveys'
                                                | 'works'
                                                | 'scores'
                                                | 'accounts'
                                        )
                                    }
                                    className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                                        tab === t.id
                                            ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white shadow-sm'
                                            : 'text-[#5c6a82] hover:text-[#18223a] hover:bg-[#f5f8ff]'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {notice && (
                            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3.5 text-xs sm:text-sm text-emerald-800 font-semibold">
                                {notice}
                            </div>
                        )}

                        {/* TAB 1: WORKS REVIEW, DOWNLOAD & PUBLISH TO SHOWCASE */}
                        {tab === 'works' && (
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {SHOWCASE_CATEGORIES.map(cat => (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                onClick={() => setCatFilter(cat.id)}
                                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                                                    catFilter === cat.id
                                                        ? `bg-gradient-to-r ${cat.pillColor} text-white shadow-sm`
                                                        : 'bg-white text-[#5c6a82] border border-[#0071e3]/15 hover:text-[#0071e3]'
                                                }`}
                                            >
                                                {cat.label}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-black/[0.08]">
                                        {[
                                            { id: 'all', label: '全部' },
                                            { id: 'pending', label: '待评阅' },
                                            { id: 'published', label: '已上墙' },
                                        ].map(f => (
                                            <button
                                                key={f.id}
                                                type="button"
                                                onClick={() =>
                                                    setPubFilter(
                                                        f.id as 'all' | 'published' | 'pending'
                                                    )
                                                }
                                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    pubFilter === f.id
                                                        ? 'bg-[#18223a] text-white'
                                                        : 'text-[#64748b]'
                                                }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {filteredWorks.length === 0 ? (
                                    <div className="bg-white rounded-3xl p-12 border border-[#0071e3]/12 text-center text-sm text-[#64748b]">
                                        暂无匹配的学生作品提交记录。学生在「我的空间」上传后将实时同步到这里。
                                    </div>
                                ) : (
                                    filteredWorks.map(work => {
                                        const draft = gradeDrafts[work.id] || {
                                            score: '',
                                            feedback: '',
                                            published: false,
                                        }
                                        return (
                                            <div
                                                key={work.id}
                                                className="bg-white rounded-3xl p-6 border border-[#0071e3]/15 shadow-sm space-y-4"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="px-3 py-0.5 rounded-full bg-[#eef5ff] text-[#0071e3] text-xs font-semibold">
                                                            {CATEGORY_LABEL[work.category]}
                                                        </span>
                                                        <span className="px-2.5 py-0.5 rounded-full bg-[#f3efff] text-[#5856d6] text-xs font-semibold">
                                                            {work.isGroup
                                                                ? `小组 · ${work.teamName}`
                                                                : '个人提交'}
                                                        </span>
                                                        <strong className="text-sm text-[#18223a]">
                                                            {work.authorName}
                                                        </strong>
                                                        <span className="text-xs text-[#64748b]">
                                                            {work.className} · 学号 {work.studentId}{' '}
                                                            · 任课老师 {work.englishTeacher}
                                                        </span>
                                                    </div>
                                                    <span className="text-[11px] text-[#64748b]">
                                                        更新于{' '}
                                                        {new Date(work.updatedAt).toLocaleString(
                                                            'zh-CN'
                                                        )}
                                                    </span>
                                                </div>

                                                <div>
                                                    <h3 className="text-base sm:text-lg font-bold text-[#18223a]">
                                                        {work.title}
                                                    </h3>
                                                    {work.members && (
                                                        <p className="text-xs text-[#5c6a82] mt-0.5">
                                                            参与组员：{work.members}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-3 text-xs">
                                                    <div className="rounded-2xl bg-[#f8fbff] border border-[#0071e3]/10 p-4 space-y-2">
                                                        {work.summary && (
                                                            <div>
                                                                <span className="font-bold text-[#0071e3]">
                                                                    作品简介：
                                                                </span>
                                                                <p className="text-[#18223a] leading-relaxed mt-0.5 whitespace-pre-wrap">
                                                                    {work.summary}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {work.videoUrl && (
                                                            <div>
                                                                <span className="font-bold text-[#0071e3]">
                                                                    视频链接：
                                                                </span>
                                                                <a
                                                                    href={work.videoUrl}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="text-[#0071e3] underline break-all ml-1"
                                                                >
                                                                    {work.videoUrl}
                                                                </a>
                                                            </div>
                                                        )}
                                                        {work.socialPlatform && (
                                                            <p className="text-[#4b5870]">
                                                                <strong>社媒账号：</strong>
                                                                {work.socialPlatform}
                                                            </p>
                                                        )}
                                                        {work.location && (
                                                            <p className="text-[#4b5870]">
                                                                <strong>调研地点：</strong>
                                                                {work.location}
                                                            </p>
                                                        )}
                                                        {work.findings.length > 0 && (
                                                            <div>
                                                                <strong className="text-[#0891b2]">
                                                                    调研发现：
                                                                </strong>
                                                                <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[#334155]">
                                                                    {work.findings.map((f, i) => (
                                                                        <li key={i}>{f}</li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                        {work.competitionName && (
                                                            <p className="text-[#c2410c]">
                                                                <strong>对接赛事：</strong>
                                                                {work.competitionName}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="rounded-2xl bg-[#f8f7ff] border border-[#5856d6]/12 p-4 space-y-2.5">
                                                        {work.promptSnippet && (
                                                            <div>
                                                                <span className="font-bold text-[#5856d6]">
                                                                    AI Prompt：
                                                                </span>
                                                                <p className="font-mono text-[11px] text-[#334155] mt-0.5 whitespace-pre-wrap">
                                                                    {work.promptSnippet}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {work.englishHighlight && (
                                                            <div>
                                                                <span className="font-bold text-[#0071e3]">
                                                                    英文高光摘录：
                                                                </span>
                                                                <p className="text-[#18223a] font-medium mt-0.5 whitespace-pre-wrap">
                                                                    {work.englishHighlight}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {work.reflection && (
                                                            <div>
                                                                <span className="font-bold text-[#5856d6]">
                                                                    学生感悟：
                                                                </span>
                                                                <p className="text-[#334155] leading-relaxed mt-0.5 whitespace-pre-wrap">
                                                                    {work.reflection}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Uploaded Photos & Downloadable Attachments */}
                                                {(work.images.length > 0 ||
                                                    work.attachments.length > 0) && (
                                                    <div className="flex flex-wrap items-start gap-4 pt-1">
                                                        {work.images.length > 0 && (
                                                            <div className="flex flex-wrap gap-2">
                                                                {work.images.map((img, idx) => (
                                                                    <a
                                                                        key={img.url + idx}
                                                                        href={img.url}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="group block w-28 rounded-xl overflow-hidden border border-black/[0.08] bg-[#f1f5f9]"
                                                                        title="点击查看大图"
                                                                    >
                                                                        <img
                                                                            src={img.url}
                                                                            alt={
                                                                                img.caption ||
                                                                                img.filename
                                                                            }
                                                                            className="w-28 h-20 object-cover group-hover:scale-105 transition-transform"
                                                                        />
                                                                        {img.caption && (
                                                                            <div className="px-1.5 py-0.5 text-[10px] text-[#4b5870] truncate bg-white">
                                                                                {img.caption}
                                                                            </div>
                                                                        )}
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {work.attachments.length > 0 && (
                                                            <div className="flex flex-wrap gap-2">
                                                                {work.attachments.map((att, idx) => (
                                                                    <a
                                                                        key={att.url + idx}
                                                                        href={att.url}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        download={att.filename}
                                                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#eef5ff] hover:bg-[#dfeaff] text-[#0071e3] text-xs font-semibold border border-[#0071e3]/25 transition-colors"
                                                                    >
                                                                        <span>
                                                                            📥 下载附件：
                                                                            {att.filename}
                                                                        </span>
                                                                        {att.size > 0 && (
                                                                            <span className="text-[11px] opacity-75">
                                                                                (
                                                                                {formatSize(
                                                                                    att.size
                                                                                )}
                                                                                )
                                                                            </span>
                                                                        )}
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Teacher Grading & Publish Controls */}
                                                <div className="pt-3 border-t border-black/[0.06] flex flex-col lg:flex-row lg:items-center gap-3">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                        value={draft.score}
                                                        onChange={e =>
                                                            setGradeDrafts(prev => ({
                                                                ...prev,
                                                                [work.id]: {
                                                                    ...draft,
                                                                    score: e.target.value,
                                                                },
                                                            }))
                                                        }
                                                        placeholder="评分(0-100)"
                                                        className="w-32 rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3 py-2 text-xs"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={draft.feedback}
                                                        onChange={e =>
                                                            setGradeDrafts(prev => ({
                                                                ...prev,
                                                                [work.id]: {
                                                                    ...draft,
                                                                    feedback: e.target.value,
                                                                },
                                                            }))
                                                        }
                                                        placeholder="输入导师评语（学生将在个人空间看到，上墙后作为导师寄语）"
                                                        className="flex-1 rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2 text-xs"
                                                    />
                                                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fff7ed] border border-[#fed7aa] text-xs font-semibold text-[#c2410c] cursor-pointer whitespace-nowrap">
                                                        <input
                                                            type="checkbox"
                                                            checked={draft.published}
                                                            onChange={e =>
                                                                setGradeDrafts(prev => ({
                                                                    ...prev,
                                                                    [work.id]: {
                                                                        ...draft,
                                                                        published: e.target.checked,
                                                                    },
                                                                }))
                                                            }
                                                            className="rounded"
                                                        />
                                                        <span>🌟 推送到「精彩成果」展厅</span>
                                                    </label>
                                                    <button
                                                        type="button"
                                                        disabled={savingId === work.id}
                                                        onClick={() => handleSaveGrade(work.id)}
                                                        className="px-5 py-2 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] hover:opacity-95 text-white text-xs font-semibold whitespace-nowrap shadow-sm"
                                                    >
                                                        {savingId === work.id
                                                            ? '保存中...'
                                                            : '保存批改'}
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    })
                                )}
                            </div>
                        )}

                        {/* TAB 2: PRE-TEST SURVEY ANALYTICS */}
                        {tab === 'surveys' && (
                            <div className="grid lg:grid-cols-12 gap-6">
                                <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-[#0071e3]/12 shadow-sm">
                                    <h2 className="text-lg font-bold text-[#18223a] mb-4">
                                        五维认知前测均分统计（N = {data.surveys.length}）
                                    </h2>
                                    <div className="space-y-4">
                                        {SURVEY_DIMENSIONS.map(dim => {
                                            const avg = data.overview.dimAverages[dim.id] || 0
                                            const pct = Math.round((avg / 5) * 100)
                                            return (
                                                <div key={dim.id}>
                                                    <div className="flex justify-between text-sm mb-1.5">
                                                        <span className="font-semibold text-[#18223a]">
                                                            {dim.code} · {dim.name}
                                                        </span>
                                                        <span
                                                            className="font-bold"
                                                            style={{ color: dim.color }}
                                                        >
                                                            {avg > 0 ? avg.toFixed(2) : '0.00'} /
                                                            5.00
                                                        </span>
                                                    </div>
                                                    <div className="h-3 bg-[#eef2f8] rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full bg-gradient-to-r ${dim.gradient}`}
                                                            style={{
                                                                width: `${Math.max(avg > 0 ? pct : 0, 2)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>

                                    <div className="mt-8">
                                        <h3 className="text-sm font-bold text-[#18223a] mb-3">
                                            按任课英语老师分布
                                        </h3>
                                        {Object.keys(data.teacherCounts).length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {Object.entries(data.teacherCounts).map(
                                                    ([teacher, count]) => (
                                                        <span
                                                            key={teacher}
                                                            className="px-3.5 py-1.5 rounded-full bg-[#f3f8ff] border border-[#0071e3]/15 text-xs font-semibold text-[#18223a]"
                                                        >
                                                            {teacher}：
                                                            <strong className="text-[#0071e3]">
                                                                {count}
                                                            </strong>{' '}
                                                            人
                                                        </span>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-[#64748b]">
                                                暂无前测提交记录
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#0071e3]/12 shadow-sm">
                                    <h2 className="text-lg font-bold text-[#18223a] mb-4">
                                        学生开放题原声摘录（质性语料）
                                    </h2>
                                    {data.surveys.length > 0 ? (
                                        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 scrollbar-thin">
                                            {data.surveys.map(s => (
                                                <div
                                                    key={s.id}
                                                    className="rounded-2xl bg-[#f8fbff] p-4 border border-[#0071e3]/10 text-xs space-y-1.5"
                                                >
                                                    <div className="flex justify-between font-semibold text-[#18223a]">
                                                        <span>
                                                            {s.name} · {s.className}
                                                        </span>
                                                        <span className="text-[#5856d6]">
                                                            均分 {s.overallScore.toFixed(2)}
                                                        </span>
                                                    </div>
                                                    {s.openExpectation && (
                                                        <p className="text-[#4b5870] leading-relaxed">
                                                            <strong>期待与困扰：</strong>
                                                            {s.openExpectation}
                                                        </p>
                                                    )}
                                                    {s.openCareerThought && (
                                                        <p className="text-[#4b5870] leading-relaxed">
                                                            <strong>就业思考：</strong>
                                                            {s.openCareerThought}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-[#64748b] py-8 text-center">
                                            学生提交前测问卷后，这里将实时呈现质性反馈语料。
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* TAB 3: TEACHER CONTINUOUS ASSESSMENT SCORES */}
                        {tab === 'scores' && (
                            <div className="bg-white rounded-3xl p-6 border border-[#0071e3]/12 shadow-sm space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={teacherFilter}
                                            onChange={e => setTeacherFilter(e.target.value)}
                                            placeholder="按任课英语老师筛选（如：张老师）"
                                            className="w-64 rounded-full border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-2 text-xs focus:outline-none focus:border-[#0071e3]"
                                        />
                                        {teacherFilter && (
                                            <button
                                                type="button"
                                                onClick={() => setTeacherFilter('')}
                                                className="text-xs text-[#5c6a82] hover:text-[#18223a]"
                                            >
                                                清除
                                            </button>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleExportCsv('scores')}
                                        className="px-4 py-2 rounded-full bg-[#eef5ff] text-[#0071e3] text-xs font-semibold border border-[#0071e3]/20"
                                    >
                                        导出当前筛选结果 CSV
                                    </button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-black/[0.08] text-[#5c6a82]">
                                                <th className="py-3 px-3 font-semibold">任课老师</th>
                                                <th className="py-3 px-3 font-semibold">班级</th>
                                                <th className="py-3 px-3 font-semibold">学号</th>
                                                <th className="py-3 px-3 font-semibold">姓名</th>
                                                <th className="py-3 px-3 font-semibold">小组</th>
                                                <th className="py-3 px-3 font-semibold">前测</th>
                                                <th className="py-3 px-3 font-semibold">作品数</th>
                                                <th className="py-3 px-3 font-semibold">作品均分</th>
                                                <th className="py-3 px-3 font-semibold">上墙</th>
                                                <th className="py-3 px-3 font-semibold">建议平时加分</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredScoreRows.length > 0 ? (
                                                filteredScoreRows.map(row => (
                                                    <tr
                                                        key={row.studentId}
                                                        className="border-b border-black/[0.04] hover:bg-[#f8fbff]"
                                                    >
                                                        <td className="py-3 px-3 font-semibold">
                                                            {row.englishTeacher}
                                                        </td>
                                                        <td className="py-3 px-3">{row.className}</td>
                                                        <td className="py-3 px-3 font-mono text-xs">
                                                            {row.studentId}
                                                        </td>
                                                        <td className="py-3 px-3 font-semibold">
                                                            {row.name}
                                                        </td>
                                                        <td className="py-3 px-3 text-xs text-[#5c6a82]">
                                                            {row.teamName || '—'}
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            {row.preSurveyDone ? (
                                                                <span className="text-emerald-600 font-semibold">
                                                                    已完成
                                                                </span>
                                                            ) : (
                                                                <span className="text-[#94a3b8]">
                                                                    未填
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-3">{row.taskCount}</td>
                                                        <td className="py-3 px-3">
                                                            {row.avgTaskScore ?? '待评'}
                                                        </td>
                                                        <td className="py-3 px-3 text-[#f97316] font-semibold">
                                                            {row.featuredCount}
                                                        </td>
                                                        <td className="py-3 px-3 font-bold text-[#0071e3]">
                                                            +{row.suggestedBonus} 分
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={10}
                                                        className="py-10 text-center text-[#64748b]"
                                                    >
                                                        暂无匹配的学生记录
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* TAB 4: STUDENT ACCOUNTS & 1-CLICK PASSWORD RESET */}
                        {tab === 'accounts' && (
                            <div className="bg-white rounded-3xl p-6 border border-[#0071e3]/12 shadow-sm space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-base sm:text-lg font-bold text-[#18223a]">
                                            成员个人空间账号与密码管理
                                        </h2>
                                        <p className="text-xs text-[#5c6a82] mt-0.5">
                                            如果学生忘记密码，点击右侧按钮即可 1 秒重置为默认密码{' '}
                                            <code className="px-1.5 py-0.5 rounded bg-[#eef5ff] text-[#0071e3] font-semibold">
                                                123456
                                            </code>
                                            （对仅填问卷未设密码的学生也可直接初始化账号）。
                                        </p>
                                    </div>
                                    <input
                                        type="text"
                                        value={accountSearch}
                                        onChange={e => setAccountSearch(e.target.value)}
                                        placeholder="搜索学号 / 姓名 / 班级 / 小组..."
                                        className="w-64 rounded-full border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-2 text-xs focus:outline-none focus:border-[#0071e3]"
                                    />
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-black/[0.08] text-[#5c6a82]">
                                                <th className="py-3 px-3 font-semibold">学号</th>
                                                <th className="py-3 px-3 font-semibold">姓名</th>
                                                <th className="py-3 px-3 font-semibold">班级</th>
                                                <th className="py-3 px-3 font-semibold">任课老师</th>
                                                <th className="py-3 px-3 font-semibold">所属小组</th>
                                                <th className="py-3 px-3 font-semibold">账号状态</th>
                                                <th className="py-3 px-3 font-semibold">前测 / 作品</th>
                                                <th className="py-3 px-3 font-semibold text-right">
                                                    操作
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredAccountRows.length > 0 ? (
                                                filteredAccountRows.map(row => (
                                                    <tr
                                                        key={row.studentId}
                                                        className="border-b border-black/[0.04] hover:bg-[#f8fbff]"
                                                    >
                                                        <td className="py-3 px-3 font-mono text-xs">
                                                            {row.studentId}
                                                        </td>
                                                        <td className="py-3 px-3 font-semibold">
                                                            {row.name}
                                                        </td>
                                                        <td className="py-3 px-3">{row.className}</td>
                                                        <td className="py-3 px-3">
                                                            {row.englishTeacher}
                                                        </td>
                                                        <td className="py-3 px-3 text-xs text-[#5c6a82]">
                                                            {row.teamName || '—'}
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            {row.hasAccount ? (
                                                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                                                                    已开通
                                                                </span>
                                                            ) : (
                                                                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-200">
                                                                    未设密码
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-3 text-xs text-[#5c6a82]">
                                                            {row.preSurveyDone ? '前测✓' : '前测—'} ·{' '}
                                                            {row.taskCount} 份作品
                                                        </td>
                                                        <td className="py-3 px-3 text-right">
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    resettingSid === row.studentId
                                                                }
                                                                onClick={() =>
                                                                    handleResetPassword(row)
                                                                }
                                                                className="px-3.5 py-1.5 rounded-full bg-[#eef5ff] hover:bg-[#dfeaff] text-[#0071e3] text-xs font-semibold transition-colors whitespace-nowrap"
                                                            >
                                                                {resettingSid === row.studentId
                                                                    ? '重置中...'
                                                                    : '重置密码为 123456'}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={8}
                                                        className="py-10 text-center text-[#64748b]"
                                                    >
                                                        暂无学生账号或档案记录
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
