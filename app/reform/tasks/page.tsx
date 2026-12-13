'use client'

import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import ReformSubNav from '@/components/ReformSubNav'
import { REFORM_META, REFORM_TASKS } from '@/lib/reform-config'
import type { TaskSubmissionRecord } from '@/lib/reform-storage'

interface StudentProgressData {
    found: boolean
    studentId: string
    name: string
    className: string
    englishTeacher: string
    preSurveyDone: boolean
    completedTaskCount: number
    totalTasks: number
    avgScore: number | null
    bonusPoints: number
    submissions: TaskSubmissionRecord[]
}

function TasksWorkspaceInner() {
    const searchParams = useSearchParams()
    const [activeTab, setActiveTab] = useState<'submit' | 'progress'>('submit')
    const [selectedTaskId, setSelectedTaskId] = useState(REFORM_TASKS[0].id)

    // Form state
    const [studentId, setStudentId] = useState('')
    const [name, setName] = useState('')
    const [className, setClassName] = useState('')
    const [englishTeacher, setEnglishTeacher] = useState('')
    const [rawDraft, setRawDraft] = useState('')
    const [promptUsed, setPromptUsed] = useState('')
    const [finalOutput, setFinalOutput] = useState('')
    const [reflection, setReflection] = useState('')

    const [copiedPrompt, setCopiedPrompt] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [submitSuccess, setSubmitSuccess] = useState('')

    // Progress lookup state
    const [queryStudentId, setQueryStudentId] = useState('')
    const [progressLoading, setProgressLoading] = useState(false)
    const [progressData, setProgressData] = useState<StudentProgressData | null>(null)

    useEffect(() => {
        const paramTask = searchParams.get('task')
        if (paramTask && REFORM_TASKS.some(t => t.id === paramTask)) {
            setSelectedTaskId(paramTask)
        }
    }, [searchParams])

    const currentTask =
        REFORM_TASKS.find(t => t.id === selectedTaskId) || REFORM_TASKS[0]

    const handleCopyPrompt = () => {
        navigator.clipboard?.writeText(currentTask.promptTemplate).catch(() => {})
        setPromptUsed(currentTask.promptTemplate)
        setCopiedPrompt(true)
        setTimeout(() => setCopiedPrompt(false), 1800)
    }

    const handleSubmitTask = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitError('')
        setSubmitSuccess('')
        setSubmitting(true)

        try {
            const res = await fetch('/api/reform/submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    taskId: currentTask.id,
                    studentId,
                    name,
                    className,
                    englishTeacher,
                    rawDraft,
                    promptUsed,
                    finalOutput,
                    reflection,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                setSubmitError(data.error || '提交失败，请检查表单内容')
                return
            }
            setSubmitSuccess(
                data.isUpdate
                    ? `已更新您的【${currentTask.code}】提交记录！可切换到“我的平时分与打卡查询”核验进度。`
                    : `【${currentTask.code}】提交成功！系统已记入您的平时考核档案。`
            )
            setQueryStudentId(studentId.trim())
        } catch {
            setSubmitError('网络异常，请稍后重试')
        } finally {
            setSubmitting(false)
        }
    }

    const handleQueryProgress = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!queryStudentId.trim()) return
        setProgressLoading(true)
        try {
            const res = await fetch(
                `/api/reform/submissions?studentId=${encodeURIComponent(queryStudentId.trim())}`
            )
            const data = await res.json()
            setProgressData(data)
        } catch {
            setProgressData(null)
        } finally {
            setProgressLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
            <ReformSubNav />

            {/* Header */}
            <section className="bg-[#fbfbfd] border-b border-black/[0.06]">
                <div className="container-custom py-10 sm:py-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <span className="inline-block px-3 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold border border-[#c4dfe8] mb-3">
                                Prompt Work Orders · 真题真做
                            </span>
                            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f] mb-2">
                                实战工单提交与平时分查询
                            </h1>
                            <p className="text-sm sm:text-base text-[#6e6e73] max-w-2xl">
                                结合{' '}
                                <a
                                    href={REFORM_META.partnerSite}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#0071e3] hover:underline font-medium"
                                >
                                    originru.com
                                </a>{' '}
                                真实素材与本站 AI 助教完成每周工单，记录“原始草稿 → Prompt 调优 → 英文终稿”完整轨迹，按完成情况对接英语平时分加分。
                            </p>
                        </div>

                        {/* Apple Segmented Control */}
                        <div className="inline-flex bg-black/[0.05] p-1 rounded-full self-start md:self-auto">
                            <button
                                type="button"
                                onClick={() => setActiveTab('submit')}
                                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                                    activeTab === 'submit'
                                        ? 'bg-white text-[#1d1d1f] shadow-sm'
                                        : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                                }`}
                            >
                                提交实战工单
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('progress')}
                                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                                    activeTab === 'progress'
                                        ? 'bg-white text-[#1d1d1f] shadow-sm'
                                        : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                                }`}
                            >
                                我的平时分与打卡查询
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <div className="container-custom py-8 sm:py-10">
                {activeTab === 'submit' ? (
                    <div className="grid lg:grid-cols-12 gap-6 items-start">
                        {/* Left Column: Task Selector & Brief */}
                        <div className="lg:col-span-5 space-y-4">
                            <div className="bg-white rounded-3xl p-5 border border-black/[0.06] shadow-sm">
                                <p className="text-xs font-semibold text-[#86868b] uppercase tracking-wider px-2 mb-3">
                                    选择本期工单（共 4 项）
                                </p>
                                <div className="space-y-2">
                                    {REFORM_TASKS.map(task => {
                                        const active = task.id === currentTask.id
                                        return (
                                            <button
                                                key={task.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedTaskId(task.id)
                                                    setSubmitSuccess('')
                                                    setSubmitError('')
                                                }}
                                                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                                                    active
                                                        ? 'bg-[#f2f9fa] border-[#5fa8aa] shadow-sm'
                                                        : 'bg-[#fbfbfd] border-transparent hover:border-black/[0.08]'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className="text-xs font-semibold text-[#3d7d7f]">
                                                        {task.code} · {task.weekLabel}
                                                    </span>
                                                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white text-[#6e6e73] border border-black/[0.06]">
                                                        权重 {task.points} 分
                                                    </span>
                                                </div>
                                                <div className="text-sm sm:text-[15px] font-semibold text-[#1d1d1f]">
                                                    {task.title}
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Task Guide & Prompt Scaffold */}
                            <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-5">
                                <div>
                                    <span className="text-xs font-semibold text-[#0071e3]">
                                        {currentTask.code} 任务说明
                                    </span>
                                    <h2 className="text-lg font-semibold text-[#1d1d1f] mt-1">
                                        {currentTask.title}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[#6e6e73] mt-1.5 leading-relaxed">
                                        {currentTask.subtitle}
                                    </p>
                                </div>

                                <div className="rounded-2xl bg-[#f8f9fa] p-4 border border-black/[0.05]">
                                    <p className="text-xs font-semibold text-[#1d1d1f] mb-2">
                                        完成步骤要求
                                    </p>
                                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#4a5568]">
                                        {currentTask.requirements.map((req, idx) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <span className="text-[#4c879d] font-bold">
                                                    {idx + 1}.
                                                </span>
                                                <span>{req}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold text-[#3d7d7f]">
                                            参考 Prompt 脚手架
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleCopyPrompt}
                                            className="text-xs font-medium text-[#0071e3] hover:underline"
                                        >
                                            {copiedPrompt
                                                ? '已复制并填入右侧 ✓'
                                                : '一键填入右侧输入框'}
                                        </button>
                                    </div>
                                    <pre className="rounded-2xl bg-[#f4fafb] border border-[#cce4e8] p-3.5 text-xs text-[#254b4c] whitespace-pre-wrap font-mono leading-relaxed">
                                        {currentTask.promptTemplate}
                                    </pre>
                                </div>

                                <div className="flex flex-wrap gap-2.5 pt-1">
                                    <Link
                                        href={`/assistant?unit=${currentTask.linkedUnit}`}
                                        target="_blank"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium transition-all"
                                    >
                                        <span>打开 AI 助教润色（新标签页）</span>
                                        <span>↗</span>
                                    </Link>
                                    <a
                                        href={REFORM_META.partnerSite}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f5f5f7] hover:bg-black/[0.08] text-[#1d1d1f] text-xs font-medium transition-colors"
                                    >
                                        <span>浏览 originru.com</span>
                                        <span>↗</span>
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Submission Form */}
                        <form
                            onSubmit={handleSubmitTask}
                            className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.06]">
                                <div>
                                    <h2 className="text-xl font-semibold text-[#1d1d1f]">
                                        提交【{currentTask.code}】作业
                                    </h2>
                                    <p className="text-xs text-[#6e6e73] mt-0.5">
                                        同一学号重复提交本工单将自动更新为最新版本
                                    </p>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold">
                                    {currentTask.weekLabel}
                                </span>
                            </div>

                            {submitError && (
                                <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                                    {submitError}
                                </div>
                            )}

                            {submitSuccess && (
                                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3.5 text-sm text-emerald-800 flex flex-wrap items-center justify-between gap-2">
                                    <span>{submitSuccess}</span>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('progress')}
                                        className="text-xs font-semibold text-emerald-700 underline"
                                    >
                                        去查我的平时分 ›
                                    </button>
                                </div>
                            )}

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        学号 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={studentId}
                                        onChange={e => setStudentId(e.target.value)}
                                        placeholder="与前测问卷一致的学号"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        姓名 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="真实姓名"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        专业班级 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={className}
                                        onChange={e => setClassName(e.target.value)}
                                        placeholder="例：25电商1班"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                        任课英语老师 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={englishTeacher}
                                        onChange={e => setEnglishTeacher(e.target.value)}
                                        placeholder="任课老师姓名"
                                        className="w-full rounded-xl border border-black/[0.12] bg-[#fbfbfd] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                    1. 我的原始草稿（中/英均可） <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={rawDraft}
                                    onChange={e => setRawDraft(e.target.value)}
                                    placeholder={`示例：${currentTask.sampleDraft}`}
                                    className="w-full rounded-2xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                    2. 我使用的 AI Prompt 提示词（记录你的调优过程）
                                </label>
                                <textarea
                                    rows={3}
                                    value={promptUsed}
                                    onChange={e => setPromptUsed(e.target.value)}
                                    placeholder="粘贴你发给 AI 助教或大模型的提示词指令..."
                                    className="w-full rounded-2xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                    3. 人机协同英文终稿（经你核对修改后的最终文案）{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={5}
                                    value={finalOutput}
                                    onChange={e => setFinalOutput(e.target.value)}
                                    placeholder={`参考范例：\n${currentTask.sampleOutput}`}
                                    className="w-full rounded-2xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5">
                                    4. 人工校对与学习反思（选填：你修改了 AI 哪句表达？学到了什么新词？）
                                </label>
                                <textarea
                                    rows={2}
                                    value={reflection}
                                    onChange={e => setReflection(e.target.value)}
                                    placeholder="例：我把 AI 翻译的 crack 改成了更专业的 cicada-wing crackles（蝉翼开片）..."
                                    className="w-full rounded-2xl border border-black/[0.12] bg-[#fbfbfd] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                />
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-8 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 transition-all"
                                >
                                    {submitting ? '正在提交...' : `提交 ${currentTask.code} 实战作业`}
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    /* Student Continuous Assessment Progress Lookup */
                    <div className="max-w-3xl mx-auto space-y-6">
                        <form
                            onSubmit={handleQueryProgress}
                            className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm"
                        >
                            <h2 className="text-xl font-semibold text-[#1d1d1f] mb-2">
                                查询我的打卡进度与平时分加分
                            </h2>
                            <p className="text-xs sm:text-sm text-[#6e6e73] mb-5">
                                输入您填报问卷/工单时使用的学号，即可查看任务完成情况、导师评分评语与当前参考平时分加分。
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <input
                                    type="text"
                                    value={queryStudentId}
                                    onChange={e => setQueryStudentId(e.target.value)}
                                    placeholder="请输入您的学号"
                                    className="flex-1 rounded-full border border-black/[0.12] bg-[#fbfbfd] px-5 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={progressLoading}
                                    className="px-7 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-sm font-semibold transition-all"
                                >
                                    {progressLoading ? '查询中...' : '立即查询'}
                                </button>
                            </div>
                        </form>

                        {progressData && (
                            progressData.found ? (
                                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-6 animate-fade-in">
                                    <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/[0.06]">
                                        <div>
                                            <h3 className="text-xl font-semibold text-[#1d1d1f]">
                                                {progressData.name}{' '}
                                                <span className="text-sm font-normal text-[#6e6e73]">
                                                    ({progressData.className} · {progressData.studentId})
                                                </span>
                                            </h3>
                                            <p className="text-xs text-[#6e6e73] mt-1">
                                                任课英语老师：{progressData.englishTeacher}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl bg-[#f2f9fa] border border-[#cce4e8] px-5 py-3 text-center">
                                            <div className="text-[11px] font-semibold text-[#3d7d7f]">
                                                当前建议平时加分
                                            </div>
                                            <div className="text-2xl font-bold text-[#0071e3]">
                                                +{progressData.bonusPoints} 分
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3 text-center">
                                        <div className="rounded-2xl bg-[#fbfbfd] p-4 border border-black/[0.05]">
                                            <div className="text-xs text-[#86868b]">学情前测问卷</div>
                                            <div
                                                className={`text-sm font-semibold mt-1 ${
                                                    progressData.preSurveyDone
                                                        ? 'text-emerald-600'
                                                        : 'text-amber-600'
                                                }`}
                                            >
                                                {progressData.preSurveyDone ? '已完成 (+2分)' : '未完成'}
                                            </div>
                                        </div>
                                        <div className="rounded-2xl bg-[#fbfbfd] p-4 border border-black/[0.05]">
                                            <div className="text-xs text-[#86868b]">实战工单完成</div>
                                            <div className="text-sm font-semibold text-[#1d1d1f] mt-1">
                                                {progressData.completedTaskCount} / {progressData.totalTasks} 份
                                            </div>
                                        </div>
                                        <div className="rounded-2xl bg-[#fbfbfd] p-4 border border-black/[0.05]">
                                            <div className="text-xs text-[#86868b]">已批改均分</div>
                                            <div className="text-sm font-semibold text-[#4c879d] mt-1">
                                                {progressData.avgScore !== null
                                                    ? `${progressData.avgScore} 分`
                                                    : '等待批改'}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-semibold text-[#1d1d1f] mb-3">
                                            已提交工单记录
                                        </h4>
                                        {progressData.submissions.length > 0 ? (
                                            <div className="space-y-3">
                                                {progressData.submissions.map(sub => (
                                                    <div
                                                        key={sub.id}
                                                        className="rounded-2xl bg-[#fbfbfd] p-4 border border-black/[0.06]"
                                                    >
                                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                                            <div className="font-semibold text-sm text-[#1d1d1f]">
                                                                {sub.taskCode} · {sub.taskTitle}
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {sub.featured && (
                                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#fdf8ec] text-[#9a7325] text-[11px] font-semibold border border-[#ebdcb9]">
                                                                        ★ 优秀案例已上墙
                                                                    </span>
                                                                )}
                                                                <span className="px-2.5 py-0.5 rounded-full bg-white border border-black/[0.08] text-xs font-semibold text-[#0071e3]">
                                                                    {sub.score !== null
                                                                        ? `${sub.score} 分`
                                                                        : '已提交 · 待评阅'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-[#4a5568] line-clamp-2 mb-2">
                                                            {sub.finalOutput}
                                                        </p>
                                                        {sub.teacherFeedback && (
                                                            <p className="text-xs text-[#3d7d7f] bg-[#eef7f9] rounded-xl px-3 py-2">
                                                                <strong>导师评语：</strong>
                                                                {sub.teacherFeedback}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-[#6e6e73] py-4">
                                                您还没有提交过实战工单，快去提交第一份作业吧！
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl p-8 border border-black/[0.06] text-center">
                                    <p className="text-sm text-[#6e6e73] mb-4">
                                        暂未查到学号 <strong className="text-[#1d1d1f]">{progressData.studentId}</strong> 的记录，请先完成前测问卷或提交工单。
                                    </p>
                                    <Link
                                        href="/reform/survey"
                                        className="inline-flex px-5 py-2.5 rounded-full bg-[#0071e3] text-white text-xs font-medium"
                                    >
                                        先去填写前测问卷 ›
                                    </Link>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default function ReformTasksPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center text-sm text-[#6e6e73]">
                    正在加载工单实战台...
                </div>
            }
        >
            <TasksWorkspaceInner />
        </Suspense>
    )
}
