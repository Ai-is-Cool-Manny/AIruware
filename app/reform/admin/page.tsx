'use client'

import { useState } from 'react'
import ReformSubNav from '@/components/ReformSubNav'
import { REFORM_TASKS, SURVEY_DIMENSIONS } from '@/lib/reform-config'
import type {
    StudentScoreRow,
    SurveyResponseRecord,
    TaskSubmissionRecord,
} from '@/lib/reform-storage'

interface AdminPayload {
    overview: {
        recruitedCount: number
        preSurveyCount: number
        submissionCount: number
        activeStudentCount: number
        dimAverages: Record<'A' | 'B' | 'C' | 'D' | 'E', number>
    }
    surveys: SurveyResponseRecord[]
    submissions: TaskSubmissionRecord[]
    summaryRows: StudentScoreRow[]
    teacherCounts: Record<string, number>
    classCounts: Record<string, number>
}

export default function ReformAdminPage() {
    const [passcode, setPasscode] = useState('')
    const [authedPass, setAuthedPass] = useState('')
    const [authError, setAuthError] = useState('')
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<AdminPayload | null>(null)
    const [tab, setTab] = useState<'surveys' | 'submissions' | 'scores'>('surveys')

    // Filters & grading drafts
    const [taskFilter, setTaskFilter] = useState('all')
    const [teacherFilter, setTeacherFilter] = useState('')
    const [gradeDrafts, setGradeDrafts] = useState<
        Record<string, { score: string; feedback: string; featured: boolean }>
    >({})
    const [savingId, setSavingId] = useState('')
    const [saveNotice, setSaveNotice] = useState('')

    const fetchAdminData = async (pass: string) => {
        setLoading(true)
        setAuthError('')
        try {
            const res = await fetch('/api/reform/admin', {
                headers: { 'x-reform-admin-pass': pass },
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
                { score: string; feedback: string; featured: boolean }
            > = {}
            for (const sub of json.submissions as TaskSubmissionRecord[]) {
                drafts[sub.id] = {
                    score: sub.score !== null ? String(sub.score) : '',
                    feedback: sub.teacherFeedback || '',
                    featured: Boolean(sub.featured),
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

    const handleSaveGrade = async (subId: string) => {
        const draft = gradeDrafts[subId]
        if (!draft) return
        setSavingId(subId)
        setSaveNotice('')
        try {
            const res = await fetch('/api/reform/admin', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-reform-admin-pass': authedPass,
                },
                body: JSON.stringify({
                    id: subId,
                    score: draft.score === '' ? null : Number(draft.score),
                    teacherFeedback: draft.feedback,
                    featured: draft.featured,
                }),
            })
            if (res.ok) {
                setSaveNotice('批改已保存并同步更新！')
                await fetchAdminData(authedPass)
                setTimeout(() => setSaveNotice(''), 2500)
            }
        } finally {
            setSavingId('')
        }
    }

    const handleExportCsv = (type: 'surveys' | 'scores') => {
        const params = new URLSearchParams({
            export: type,
            pass: authedPass,
        })
        if (type === 'scores' && teacherFilter.trim()) {
            params.set('teacher', teacherFilter.trim())
        }
        window.open(`/api/reform/admin?${params.toString()}`, '_blank')
    }

    const filteredSubmissions =
        data?.submissions.filter(s =>
            taskFilter === 'all' ? true : s.taskId === taskFilter
        ) || []

    const filteredScoreRows =
        data?.summaryRows.filter(r =>
            teacherFilter.trim()
                ? r.englishTeacher.includes(teacherFilter.trim())
                : true
        ) || []

    return (
        <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
            <ReformSubNav />

            <div className="container-custom py-10">
                {!data ? (
                    <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-black/[0.06] shadow-sm mt-8">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold mb-3">
                            Teacher Dashboard
                        </span>
                        <h1 className="text-2xl font-semibold text-[#1d1d1f] mb-2">
                            教改数据与平时分管理后台
                        </h1>
                        <p className="text-xs sm:text-sm text-[#6e6e73] leading-relaxed mb-6">
                            供项目负责人及教研组老师查看学情前测统计、批改工单、设置优秀案例上墙并一键导出 Excel/SPSS 数据表。
                        </p>

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                    教师管理口令
                                </label>
                                <input
                                    type="password"
                                    value={passcode}
                                    onChange={e => setPasscode(e.target.value)}
                                    placeholder="请输入管理口令"
                                    className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                    required
                                />
                                <p className="text-[11px] text-[#86868b] mt-1.5">
                                    当前已接入 Cloudflare D1 云数据库；如需修改口令可在 Vercel 环境变量更新 REFORM_ADMIN_PASSWORD。
                                </p>
                            </div>

                            {authError && (
                                <p className="text-xs text-red-600 font-medium">{authError}</p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-semibold transition-all"
                            >
                                {loading ? '正在验证...' : '进入教师后台'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Top Admin Header */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-black/[0.06] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#4c879d] mb-1">
                                    Tianqing Global Workshop · Data Hub
                                </p>
                                <h1 className="text-2xl font-semibold text-[#1d1d1f]">
                                    天青出海工坊 · 教改实证数据后台
                                </h1>
                                <p className="text-xs sm:text-sm text-[#6e6e73] mt-1">
                                    前测回收 <strong>{data.overview.preSurveyCount}</strong> 份 · 实战工单 <strong>{data.overview.submissionCount}</strong> 份 · 覆盖学号 <strong>{data.overview.activeStudentCount}</strong> 人
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => handleExportCsv('surveys')}
                                    className="px-4 py-2 rounded-full bg-[#eef7f9] hover:bg-[#ddf0f4] text-[#254b4c] text-xs font-semibold border border-[#c4dfe8] transition-colors"
                                >
                                    导出前测全量 CSV (Excel/SPSS)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExportCsv('scores')}
                                    className="px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold transition-colors"
                                >
                                    导出教研组平时分汇总 CSV
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fetchAdminData(authedPass)}
                                    className="px-3.5 py-2 rounded-full bg-[#f5f5f7] hover:bg-black/[0.08] text-xs font-medium text-[#1d1d1f]"
                                >
                                    刷新数据
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="inline-flex bg-black/[0.05] p-1 rounded-full">
                            {[
                                { id: 'surveys', label: `前测学情统计 (${data.surveys.length})` },
                                {
                                    id: 'submissions',
                                    label: `工单批改与上墙 (${data.submissions.length})`,
                                },
                                {
                                    id: 'scores',
                                    label: `教研组平时分汇总 (${data.summaryRows.length})`,
                                },
                            ].map(t => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() =>
                                        setTab(t.id as 'surveys' | 'submissions' | 'scores')
                                    }
                                    className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                                        tab === t.id
                                            ? 'bg-white text-[#1d1d1f] shadow-sm'
                                            : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {saveNotice && (
                            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 font-medium">
                                {saveNotice}
                            </div>
                        )}

                        {/* TAB 1: Surveys Analytics */}
                        {tab === 'surveys' && (
                            <div className="grid lg:grid-cols-12 gap-6">
                                <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-black/[0.06] shadow-sm">
                                    <h2 className="text-lg font-semibold text-[#1d1d1f] mb-4">
                                        五维认知前测均分统计（N = {data.surveys.length}）
                                    </h2>
                                    <div className="space-y-4">
                                        {SURVEY_DIMENSIONS.map(dim => {
                                            const avg = data.overview.dimAverages[dim.id] || 0
                                            const pct = Math.round((avg / 5) * 100)
                                            return (
                                                <div key={dim.id}>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span className="font-medium text-[#1d1d1f]">
                                                            {dim.code} · {dim.name}
                                                        </span>
                                                        <span className="font-semibold text-[#1d1d1f]">
                                                            {avg > 0 ? avg.toFixed(2) : '0.00'} / 5.00
                                                        </span>
                                                    </div>
                                                    <div className="h-3 bg-[#f2f4f7] rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full rounded-full"
                                                            style={{
                                                                width: `${Math.max(avg > 0 ? pct : 0, 2)}%`,
                                                                backgroundColor: dim.color,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>

                                    <div className="mt-8">
                                        <h3 className="text-sm font-semibold text-[#1d1d1f] mb-3">
                                            按任课英语老师分布
                                        </h3>
                                        {Object.keys(data.teacherCounts).length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {Object.entries(data.teacherCounts).map(
                                                    ([teacher, count]) => (
                                                        <span
                                                            key={teacher}
                                                            className="px-3.5 py-1.5 rounded-full bg-[#f5f5f7] text-xs font-medium text-[#1d1d1f]"
                                                        >
                                                            {teacher}：<strong className="text-[#0071e3]">{count}</strong> 人
                                                        </span>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-[#86868b]">暂无前测提交记录</p>
                                        )}
                                    </div>
                                </div>

                                <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-black/[0.06] shadow-sm">
                                    <h2 className="text-lg font-semibold text-[#1d1d1f] mb-4">
                                        学生开放题原声摘录（质性语料）
                                    </h2>
                                    {data.surveys.length > 0 ? (
                                        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 scrollbar-thin">
                                            {data.surveys.map(s => (
                                                <div
                                                    key={s.id}
                                                    className="rounded-2xl bg-[#fbfbfd] p-4 border border-black/[0.05] text-xs space-y-1.5"
                                                >
                                                    <div className="flex justify-between font-semibold text-[#1d1d1f]">
                                                        <span>
                                                            {s.name} · {s.className}
                                                        </span>
                                                        <span className="text-[#4c879d]">
                                                            均分 {s.overallScore.toFixed(2)}
                                                        </span>
                                                    </div>
                                                    {s.openExpectation && (
                                                        <p className="text-[#4a5568] leading-relaxed">
                                                            <strong>期待与困扰：</strong>
                                                            {s.openExpectation}
                                                        </p>
                                                    )}
                                                    {s.openCareerThought && (
                                                        <p className="text-[#4a5568] leading-relaxed">
                                                            <strong>就业思考：</strong>
                                                            {s.openCareerThought}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-[#86868b] py-8 text-center">
                                            学生提交前测问卷后，这里将实时呈现质性反馈语料。
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* TAB 2: Submissions Review & Showcase */}
                        {tab === 'submissions' && (
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setTaskFilter('all')}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${
                                            taskFilter === 'all'
                                                ? 'bg-[#1d1d1f] text-white'
                                                : 'bg-white text-[#6e6e73] border border-black/[0.06]'
                                        }`}
                                    >
                                        全部工单 ({data.submissions.length})
                                    </button>
                                    {REFORM_TASKS.map(t => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setTaskFilter(t.id)}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${
                                                taskFilter === t.id
                                                    ? 'bg-[#1d1d1f] text-white'
                                                    : 'bg-white text-[#6e6e73] border border-black/[0.06]'
                                            }`}
                                        >
                                            {t.code}
                                        </button>
                                    ))}
                                </div>

                                {filteredSubmissions.length > 0 ? (
                                    filteredSubmissions.map(sub => {
                                        const draft = gradeDrafts[sub.id] || {
                                            score: '',
                                            feedback: '',
                                            featured: false,
                                        }
                                        return (
                                            <div
                                                key={sub.id}
                                                className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-4"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <span className="px-2.5 py-0.5 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold mr-2">
                                                            {sub.taskCode}
                                                        </span>
                                                        <strong className="text-sm text-[#1d1d1f]">
                                                            {sub.name}
                                                        </strong>
                                                        <span className="text-xs text-[#6e6e73] ml-2">
                                                            {sub.className} · 学号 {sub.studentId} · 任课老师 {sub.englishTeacher}
                                                        </span>
                                                    </div>
                                                    <span className="text-[11px] text-[#86868b]">
                                                        更新于 {new Date(sub.updatedAt).toLocaleString('zh-CN')}
                                                    </span>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-3 text-xs">
                                                    <div className="rounded-2xl bg-[#f8f9fa] p-4">
                                                        <div className="font-semibold text-[#86868b] mb-1">
                                                            原始草稿
                                                        </div>
                                                        <p className="text-[#1d1d1f] whitespace-pre-wrap leading-relaxed">
                                                            {sub.rawDraft}
                                                        </p>
                                                        {sub.promptUsed && (
                                                            <div className="mt-3 pt-2.5 border-t border-black/[0.06]">
                                                                <div className="font-semibold text-[#4c879d] mb-1">
                                                                    Prompt 指令
                                                                </div>
                                                                <p className="font-mono text-[11px] text-[#4a5568] whitespace-pre-wrap">
                                                                    {sub.promptUsed}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="rounded-2xl bg-[#f2f9fa] p-4 border border-[#cce4e8]">
                                                        <div className="font-semibold text-[#3d7d7f] mb-1">
                                                            AI 协同英文终稿
                                                        </div>
                                                        <p className="text-[#1d1d1f] font-medium whitespace-pre-wrap leading-relaxed">
                                                            {sub.finalOutput}
                                                        </p>
                                                        {sub.reflection && (
                                                            <p className="mt-3 pt-2 border-t border-[#cce4e8] text-[#4a5568]">
                                                                <strong>学生反思：</strong>
                                                                {sub.reflection}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Grading Controls */}
                                                <div className="pt-3 border-t border-black/[0.06] flex flex-col md:flex-row md:items-center gap-3">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                        value={draft.score}
                                                        onChange={e =>
                                                            setGradeDrafts(prev => ({
                                                                ...prev,
                                                                [sub.id]: {
                                                                    ...draft,
                                                                    score: e.target.value,
                                                                },
                                                            }))
                                                        }
                                                        placeholder="评分(0-100)"
                                                        className="w-32 rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3 py-2 text-xs"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={draft.feedback}
                                                        onChange={e =>
                                                            setGradeDrafts(prev => ({
                                                                ...prev,
                                                                [sub.id]: {
                                                                    ...draft,
                                                                    feedback: e.target.value,
                                                                },
                                                            }))
                                                        }
                                                        placeholder="输入导师评语（将展示给学生及优秀案例墙）"
                                                        className="flex-1 rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2 text-xs"
                                                    />
                                                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1d1d1f] cursor-pointer whitespace-nowrap">
                                                        <input
                                                            type="checkbox"
                                                            checked={draft.featured}
                                                            onChange={e =>
                                                                setGradeDrafts(prev => ({
                                                                    ...prev,
                                                                    [sub.id]: {
                                                                        ...draft,
                                                                        featured: e.target.checked,
                                                                    },
                                                                }))
                                                            }
                                                            className="rounded"
                                                        />
                                                        <span>优秀案例上墙</span>
                                                    </label>
                                                    <button
                                                        type="button"
                                                        disabled={savingId === sub.id}
                                                        onClick={() => handleSaveGrade(sub.id)}
                                                        className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold whitespace-nowrap"
                                                    >
                                                        {savingId === sub.id ? '保存中...' : '保存批改'}
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    })
                                ) : (
                                    <div className="bg-white rounded-3xl p-10 border border-black/[0.06] text-center text-sm text-[#86868b]">
                                        暂无学生工单提交记录。
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 3: Continuous Assessment Table for English Dept */}
                        {tab === 'scores' && (
                            <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={teacherFilter}
                                            onChange={e => setTeacherFilter(e.target.value)}
                                            placeholder="按任课英语老师筛选（如：张老师）"
                                            className="w-64 rounded-full border border-black/[0.12] bg-[#fbfbfd] px-4 py-2 text-xs focus:outline-none focus:border-[#0071e3]"
                                        />
                                        {teacherFilter && (
                                            <button
                                                type="button"
                                                onClick={() => setTeacherFilter('')}
                                                className="text-xs text-[#6e6e73] hover:text-[#1d1d1f]"
                                            >
                                                清除
                                            </button>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleExportCsv('scores')}
                                        className="px-4 py-2 rounded-full bg-[#eef7f9] text-[#254b4c] text-xs font-semibold border border-[#c4dfe8]"
                                    >
                                        导出当前筛选结果 CSV
                                    </button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-black/[0.08] text-[#6e6e73]">
                                                <th className="py-3 px-3 font-semibold">任课老师</th>
                                                <th className="py-3 px-3 font-semibold">班级</th>
                                                <th className="py-3 px-3 font-semibold">学号</th>
                                                <th className="py-3 px-3 font-semibold">姓名</th>
                                                <th className="py-3 px-3 font-semibold">前测</th>
                                                <th className="py-3 px-3 font-semibold">工单数</th>
                                                <th className="py-3 px-3 font-semibold">工单均分</th>
                                                <th className="py-3 px-3 font-semibold">建议平时加分</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredScoreRows.length > 0 ? (
                                                filteredScoreRows.map(row => (
                                                    <tr
                                                        key={row.studentId}
                                                        className="border-b border-black/[0.04] hover:bg-[#fbfbfd]"
                                                    >
                                                        <td className="py-3 px-3 font-medium">
                                                            {row.englishTeacher}
                                                        </td>
                                                        <td className="py-3 px-3">{row.className}</td>
                                                        <td className="py-3 px-3 font-mono text-xs">
                                                            {row.studentId}
                                                        </td>
                                                        <td className="py-3 px-3 font-medium">
                                                            {row.name}
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            {row.preSurveyDone ? (
                                                                <span className="text-emerald-600 font-medium">
                                                                    已完成
                                                                </span>
                                                            ) : (
                                                                <span className="text-[#86868b]">
                                                                    未填
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-3">{row.taskCount}</td>
                                                        <td className="py-3 px-3">
                                                            {row.avgTaskScore ?? '待评'}
                                                        </td>
                                                        <td className="py-3 px-3 font-semibold text-[#0071e3]">
                                                            +{row.suggestedBonus} 分
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={8}
                                                        className="py-10 text-center text-[#86868b]"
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
                    </div>
                )}
            </div>
        </div>
    )
}
