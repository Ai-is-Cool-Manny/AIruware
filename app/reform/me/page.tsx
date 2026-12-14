'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ReformSubNav from '@/components/ReformSubNav'
import {
    SHOWCASE_CATEGORIES,
    SURVEY_DIMENSIONS,
    type ShowcaseCategory,
} from '@/lib/reform-config'
import type {
    PublicStudentUser,
    StudentWorkRecord,
    SurveyResponseRecord,
    WorkAttachmentItem,
    WorkImageItem,
} from '@/lib/reform-storage'

interface StudentProgressPayload {
    user: PublicStudentUser
    progress: {
        preSurveyDone: boolean
        preSurvey: SurveyResponseRecord | null
        works: StudentWorkRecord[]
        completedTaskCount: number
        publishedCount: number
        avgScore: number | null
        bonusPoints: number
    }
}

const WORK_CATEGORY_OPTIONS = SHOWCASE_CATEGORIES.filter(
    c => c.id !== 'all'
) as {
    id: ShowcaseCategory
    label: string
    pillColor: string
}[]

const CATEGORY_LABEL_MAP: Record<ShowcaseCategory, string> = {
    video: '英文短视频 · 社媒运营',
    research: '企业实地调研',
    'ai-work': 'AI 作品与汝瓷宣讲',
    competition: '职规赛与赛事风采',
}

function formatBytes(bytes: number): string {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function compressImageIfNeeded(file: File): Promise<File> {
    if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
    try {
        const imgUrl = URL.createObjectURL(file)
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image()
            el.onload = () => resolve(el)
            el.onerror = reject
            el.src = imgUrl
        })
        URL.revokeObjectURL(imgUrl)

        const maxDim = 1400
        let { width, height } = img
        if (width <= maxDim && height <= maxDim && file.size <= 600 * 1024) {
            return file
        }
        if (width > height && width > maxDim) {
            height = Math.round((height * maxDim) / width)
            width = maxDim
        } else if (height >= width && height > maxDim) {
            width = Math.round((width * maxDim) / height)
            height = maxDim
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) return file
        ctx.drawImage(img, 0, 0, width, height)

        const blob = await new Promise<Blob | null>(resolve =>
            canvas.toBlob(resolve, 'image/jpeg', 0.82)
        )
        if (!blob) return file
        const stem = file.name.replace(/\.[^.]+$/, '')
        return new File([blob], `${stem}.jpg`, { type: 'image/jpeg' })
    } catch {
        return file
    }
}

export default function ReformStudentSpacePage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState<StudentProgressPayload | null>(null)
    const [showBaseline, setShowBaseline] = useState(false)
    const [showSettings, setShowSettings] = useState(false)

    // Profile / password settings state
    const [editTeamName, setEditTeamName] = useState('')
    const [editClassName, setEditClassName] = useState('')
    const [editTeacher, setEditTeacher] = useState('')
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [settingsMsg, setSettingsMsg] = useState('')
    const [settingsErr, setSettingsErr] = useState('')
    const [savingSettings, setSavingSettings] = useState(false)

    // Work editor state
    const [editingId, setEditingId] = useState<string | null>(null)
    const [isGroup, setIsGroup] = useState(true)
    const [teamName, setTeamName] = useState('')
    const [members, setMembers] = useState('')
    const [category, setCategory] = useState<ShowcaseCategory>('video')
    const [title, setTitle] = useState('')
    const [summary, setSummary] = useState('')
    const [reflection, setReflection] = useState('')
    const [videoUrl, setVideoUrl] = useState('')
    const [socialPlatform, setSocialPlatform] = useState('')
    const [location, setLocation] = useState('')
    const [findingsText, setFindingsText] = useState('')
    const [promptSnippet, setPromptSnippet] = useState('')
    const [englishHighlight, setEnglishHighlight] = useState('')
    const [competitionName, setCompetitionName] = useState('')
    const [images, setImages] = useState<WorkImageItem[]>([])
    const [attachments, setAttachments] = useState<WorkAttachmentItem[]>([])

    const [uploadingImg, setUploadingImg] = useState(false)
    const [uploadingDoc, setUploadingDoc] = useState(false)
    const [submittingWork, setSubmittingWork] = useState(false)
    const [workError, setWorkError] = useState('')
    const [workSuccess, setWorkSuccess] = useState('')

    const loadMine = useCallback(async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/reform/works?scope=mine', { cache: 'no-store' })
            if (res.status === 401) {
                setData(null)
                return
            }
            if (res.ok) {
                const json = (await res.json()) as StudentProgressPayload
                setData(json)
                setEditTeamName(json.user.teamName || '')
                setEditClassName(json.user.className || '')
                setEditTeacher(json.user.englishTeacher || '')
                setTeamName(prev => prev || json.user.teamName || '')
            }
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadMine()
    }, [loadMine])

    const resetEditor = (defaultTeam?: string) => {
        setEditingId(null)
        setTitle('')
        setSummary('')
        setReflection('')
        setVideoUrl('')
        setSocialPlatform('')
        setLocation('')
        setFindingsText('')
        setPromptSnippet('')
        setEnglishHighlight('')
        setCompetitionName('')
        setImages([])
        setAttachments([])
        if (defaultTeam !== undefined) setTeamName(defaultTeam)
    }

    const handleStartEdit = (work: StudentWorkRecord) => {
        setEditingId(work.id)
        setIsGroup(work.isGroup)
        setTeamName(work.teamName)
        setMembers(work.members)
        setCategory(work.category)
        setTitle(work.title)
        setSummary(work.summary)
        setReflection(work.reflection)
        setVideoUrl(work.videoUrl)
        setSocialPlatform(work.socialPlatform)
        setLocation(work.location)
        setFindingsText(work.findings.join('\n'))
        setPromptSnippet(work.promptSnippet)
        setEnglishHighlight(work.englishHighlight)
        setCompetitionName(work.competitionName)
        setImages(work.images || [])
        setAttachments(work.attachments || [])
        setWorkError('')
        setWorkSuccess('')
        document.getElementById('work-editor-section')?.scrollIntoView({ behavior: 'smooth' })
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        e.target.value = ''
        if (!files.length) return
        const remaining = 3 - images.length
        if (remaining <= 0) {
            setWorkError('每个作品最多上传 3 张精选照片')
            return
        }
        setWorkError('')
        setUploadingImg(true)
        try {
            const uploaded: WorkImageItem[] = []
            for (const rawFile of files.slice(0, remaining)) {
                const compressed = await compressImageIfNeeded(rawFile)
                const fd = new FormData()
                fd.append('file', compressed)
                const res = await fetch('/api/reform/upload', {
                    method: 'POST',
                    body: fd,
                })
                const json = await res.json()
                if (!res.ok) {
                    setWorkError(json.error || '图片上传失败')
                    break
                }
                uploaded.push({
                    url: json.url,
                    caption: '',
                    filename: json.filename,
                })
            }
            if (uploaded.length) {
                setImages(prev => [...prev, ...uploaded].slice(0, 3))
            }
        } catch {
            setWorkError('图片上传异常，请重试')
        } finally {
            setUploadingImg(false)
        }
    }

    const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        e.target.value = ''
        if (!files.length) return
        const remaining = 2 - attachments.length
        if (remaining <= 0) {
            setWorkError('每个作品最多上传 2 份文档附件')
            return
        }
        setWorkError('')
        setUploadingDoc(true)
        try {
            const uploaded: WorkAttachmentItem[] = []
            for (const file of files.slice(0, remaining)) {
                const fd = new FormData()
                fd.append('file', file)
                const res = await fetch('/api/reform/upload', {
                    method: 'POST',
                    body: fd,
                })
                const json = await res.json()
                if (!res.ok) {
                    setWorkError(json.error || '文档附件上传失败')
                    break
                }
                uploaded.push({
                    url: json.url,
                    filename: json.filename,
                    size: json.size,
                })
            }
            if (uploaded.length) {
                setAttachments(prev => [...prev, ...uploaded].slice(0, 2))
            }
        } catch {
            setWorkError('附件上传异常，请重试')
        } finally {
            setUploadingDoc(false)
        }
    }

    const handleSubmitWork = async (e: React.FormEvent) => {
        e.preventDefault()
        setWorkError('')
        setWorkSuccess('')

        if (!title.trim()) {
            setWorkError('请填写作品标题')
            return
        }
        if (isGroup && !teamName.trim()) {
            setWorkError('选择「代表小组提交」时，请填写小组名称')
            return
        }

        setSubmittingWork(true)
        try {
            const payload = {
                id: editingId || undefined,
                isGroup,
                teamName: isGroup ? teamName.trim() : '',
                members: isGroup ? members.trim() : '',
                category,
                title: title.trim(),
                summary: summary.trim(),
                reflection: reflection.trim(),
                videoUrl: videoUrl.trim(),
                socialPlatform: socialPlatform.trim(),
                location: location.trim(),
                findings: findingsText
                    .split(/\r?\n/)
                    .map(s => s.trim())
                    .filter(Boolean),
                promptSnippet: promptSnippet.trim(),
                englishHighlight: englishHighlight.trim(),
                competitionName: competitionName.trim(),
                images,
                attachments,
            }

            const res = await fetch('/api/reform/works', {
                method: editingId ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
            const json = await res.json()
            if (!res.ok) {
                setWorkError(json.error || '保存作品失败')
                return
            }
            setWorkSuccess(
                editingId
                    ? '作品修改已保存！'
                    : '🎉 作品提交成功！老师在后台查阅点评后，优秀作品将推送至「精彩成果」展厅公开展示。'
            )
            resetEditor(isGroup ? teamName.trim() : data?.user.teamName || '')
            await loadMine()
            window.dispatchEvent(new Event('reform-auth-changed'))
        } catch {
            setWorkError('网络请求异常，请稍后重试')
        } finally {
            setSubmittingWork(false)
        }
    }

    const handleDeleteWork = async (workId: string) => {
        if (!window.confirm('确定要删除这条未上墙的作品记录吗？')) return
        try {
            const res = await fetch(`/api/reform/works?id=${encodeURIComponent(workId)}`, {
                method: 'DELETE',
            })
            const json = await res.json()
            if (!res.ok) {
                setWorkError(json.error || '删除失败')
                return
            }
            if (editingId === workId) resetEditor()
            await loadMine()
        } catch {
            setWorkError('删除异常，请重试')
        }
    }

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault()
        setSettingsErr('')
        setSettingsMsg('')
        setSavingSettings(true)
        try {
            const res = await fetch('/api/reform/auth/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    teamName: editTeamName,
                    className: editClassName,
                    englishTeacher: editTeacher,
                    currentPassword: newPassword ? currentPassword : '',
                    newPassword: newPassword || '',
                }),
            })
            const json = await res.json()
            if (!res.ok) {
                setSettingsErr(json.error || '保存失败')
                return
            }
            setSettingsMsg(newPassword ? '资料与新密码已更新！' : '个人与小组资料已更新！')
            setCurrentPassword('')
            setNewPassword('')
            await loadMine()
            window.dispatchEvent(new Event('reform-auth-changed'))
        } catch {
            setSettingsErr('网络异常，请重试')
        } finally {
            setSavingSettings(false)
        }
    }

    const handleLogout = async () => {
        await fetch('/api/reform/auth/logout', { method: 'POST' })
        window.dispatchEvent(new Event('reform-auth-changed'))
        router.push('/reform/login')
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f4f8ff] via-[#fafcff] to-[#f4f6fb] text-[#18223a]">
            <ReformSubNav />

            <div className="container-custom py-8 sm:py-12">
                {loading ? (
                    <div className="max-w-lg mx-auto bg-white rounded-3xl p-10 text-center text-sm text-[#5c6a82] border border-[#0071e3]/12">
                        正在加载你的工坊空间...
                    </div>
                ) : !data ? (
                    <div className="max-w-lg mx-auto bg-white rounded-[28px] p-9 border border-[#0071e3]/15 shadow-lg text-center space-y-5 mt-6">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#0071e3] to-[#5856d6] text-white flex items-center justify-center text-2xl shadow-md">
                            ✦
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-[#18223a]">
                                请先登录你的「我的空间」
                            </h1>
                            <p className="text-sm text-[#5c6a82] mt-2 leading-relaxed">
                                使用你的学号和登录密码进入空间，即可随时上传小组英文短视频、企业调研照片与报告、AI 宣讲作品，并查看导师点评。
                            </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3 pt-1">
                            <Link
                                href="/reform/login"
                                className="px-7 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 hover:opacity-95"
                            >
                                立即登录 / 激活账号 ›
                            </Link>
                            <Link
                                href="/reform/survey"
                                className="px-6 py-3 rounded-full bg-[#eef5ff] text-[#0071e3] text-sm font-semibold hover:bg-[#e1eeff]"
                            >
                                填前测顺手开通
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* 1. Vibrant Apple Profile & Growth Summary Banner */}
                        <section className="bg-white rounded-[28px] p-6 sm:p-8 border border-[#0071e3]/18 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#0071e3] via-[#5856d6] to-[#06b6d4]" />

                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0071e3] via-[#5856d6] to-[#06b6d4] text-white flex items-center justify-center text-xl font-bold shadow-md flex-shrink-0">
                                        {data.user.name.slice(0, 1)}
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-xl sm:text-2xl font-bold text-[#18223a]">
                                                {data.user.name}的工坊空间
                                            </h1>
                                            {data.user.teamName && (
                                                <span className="px-3 py-0.5 rounded-full bg-[#eef2ff] text-[#4f46e5] text-xs font-semibold">
                                                    小组：{data.user.teamName}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs sm:text-sm text-[#5c6a82] mt-1">
                                            学号 {data.user.studentId} · {data.user.className} ·
                                            任课英语老师：{data.user.englishTeacher}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-2.5 mt-3">
                                            <button
                                                type="button"
                                                onClick={() => setShowSettings(s => !s)}
                                                className="px-3.5 py-1.5 rounded-full bg-[#f1f5fb] hover:bg-[#e5eefc] text-xs font-semibold text-[#18223a] transition-colors"
                                            >
                                                {showSettings ? '收起资料设置' : '修改小组 / 密码'}
                                            </button>
                                            {data.progress.preSurvey && (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowBaseline(s => !s)}
                                                    className="px-3.5 py-1.5 rounded-full bg-[#eef6ff] hover:bg-[#dfeaff] text-xs font-semibold text-[#0071e3] transition-colors"
                                                >
                                                    {showBaseline
                                                        ? '收起初始能力画像'
                                                        : '查看我的五维初始画像'}
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#64748b] hover:text-rose-600 transition-colors"
                                            >
                                                退出登录
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* 3 Bright Achievement Stat Cards */}
                                <div className="grid grid-cols-3 gap-3 lg:w-[400px] flex-shrink-0">
                                    <div className="rounded-2xl bg-[#f3f8ff] border border-[#0071e3]/15 p-3.5 text-center">
                                        <div className="text-[11px] font-semibold text-[#0071e3]">
                                            学情前测
                                        </div>
                                        {data.progress.preSurveyDone ? (
                                            <div className="text-base sm:text-lg font-bold text-[#18223a] mt-1">
                                                已完成
                                            </div>
                                        ) : (
                                            <Link
                                                href="/reform/survey"
                                                className="inline-block text-xs font-bold text-rose-600 underline mt-1.5"
                                            >
                                                去填写 ›
                                            </Link>
                                        )}
                                    </div>
                                    <div className="rounded-2xl bg-[#f5f3ff] border border-[#5856d6]/15 p-3.5 text-center">
                                        <div className="text-[11px] font-semibold text-[#5856d6]">
                                            已交作品
                                        </div>
                                        <div className="text-base sm:text-lg font-bold text-[#18223a] mt-1">
                                            {data.progress.works.length} 份
                                        </div>
                                    </div>
                                    <div className="rounded-2xl bg-[#ecfeff] border border-[#0891b2]/15 p-3.5 text-center">
                                        <div className="text-[11px] font-semibold text-[#0891b2]">
                                            精选上墙
                                        </div>
                                        <div className="text-base sm:text-lg font-bold text-[#18223a] mt-1">
                                            {data.progress.publishedCount} 份
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Collapsible Baseline Profile */}
                            {showBaseline && data.progress.preSurvey && (
                                <div className="mt-6 pt-6 border-t border-black/[0.06]">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                                        <h2 className="text-sm font-bold text-[#18223a]">
                                            我的入营五维初始成长画像（综合均分{' '}
                                            {data.progress.preSurvey.overallScore.toFixed(2)} /
                                            5.00）
                                        </h2>
                                        <Link
                                            href="/reform/survey"
                                            className="text-xs font-semibold text-[#0071e3] hover:underline"
                                        >
                                            查看或更新前测 ›
                                        </Link>
                                    </div>
                                    <div className="grid sm:grid-cols-5 gap-3">
                                        {SURVEY_DIMENSIONS.map(dim => {
                                            const sc =
                                                data.progress.preSurvey?.dimensionScores?.[
                                                    dim.id
                                                ] || 0
                                            return (
                                                <div
                                                    key={dim.id}
                                                    className="rounded-2xl bg-[#f8fbff] border border-[#0071e3]/10 p-3.5"
                                                >
                                                    <div className="text-[11px] font-semibold text-[#5c6a82]">
                                                        {dim.shortName}
                                                    </div>
                                                    <div
                                                        className="text-lg font-bold mt-1"
                                                        style={{ color: dim.color }}
                                                    >
                                                        {sc.toFixed(2)}
                                                    </div>
                                                    <div className="h-1.5 bg-[#e8eef6] rounded-full mt-2 overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full bg-gradient-to-r ${dim.gradient}`}
                                                            style={{
                                                                width: `${Math.round((sc / 5) * 100)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Collapsible Settings & Password Panel */}
                            {showSettings && (
                                <form
                                    onSubmit={handleSaveSettings}
                                    className="mt-6 pt-6 border-t border-black/[0.06] space-y-4"
                                >
                                    <h2 className="text-sm font-bold text-[#18223a]">
                                        更新小组与学籍资料 / 修改登录密码
                                    </h2>
                                    {settingsMsg && (
                                        <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2">
                                            {settingsMsg}
                                        </p>
                                    )}
                                    {settingsErr && (
                                        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
                                            {settingsErr}
                                        </p>
                                    )}
                                    <div className="grid sm:grid-cols-3 gap-3.5">
                                        <div>
                                            <label className="block text-[11px] font-semibold text-[#5c6a82] mb-1">
                                                所属小组名称
                                            </label>
                                            <input
                                                type="text"
                                                value={editTeamName}
                                                onChange={e => setEditTeamName(e.target.value)}
                                                placeholder="例：第 01 组 · 瓷韵映像小队"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3 py-2 text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold text-[#5c6a82] mb-1">
                                                专业与班级
                                            </label>
                                            <input
                                                type="text"
                                                value={editClassName}
                                                onChange={e => setEditClassName(e.target.value)}
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3 py-2 text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold text-[#5c6a82] mb-1">
                                                任课英语老师
                                            </label>
                                            <input
                                                type="text"
                                                value={editTeacher}
                                                onChange={e => setEditTeacher(e.target.value)}
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3 py-2 text-xs sm:text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid sm:grid-cols-3 gap-3.5 items-end">
                                        <div>
                                            <label className="block text-[11px] font-semibold text-[#5c6a82] mb-1">
                                                当前密码（修改密码时填写）
                                            </label>
                                            <input
                                                type="password"
                                                value={currentPassword}
                                                onChange={e => setCurrentPassword(e.target.value)}
                                                placeholder="不改密码请留空"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3 py-2 text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold text-[#5c6a82] mb-1">
                                                新密码（至少 6 位）
                                            </label>
                                            <input
                                                type="password"
                                                value={newPassword}
                                                onChange={e => setNewPassword(e.target.value)}
                                                placeholder="不改密码请留空"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3 py-2 text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <button
                                                type="submit"
                                                disabled={savingSettings}
                                                className="w-full py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0062c4] text-white text-xs sm:text-sm font-semibold transition-all"
                                            >
                                                {savingSettings ? '保存中...' : '保存资料更改'}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </section>

                        {/* 2. Work Submission / Editor Card */}
                        <section
                            id="work-editor-section"
                            className="bg-white rounded-[28px] p-6 sm:p-8 border border-[#0071e3]/15 shadow-sm"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                <div>
                                    <span className="inline-block px-3 py-0.5 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-[11px] font-semibold mb-1.5">
                                        {editingId ? '编辑作品' : '提交新作品 / 作业'}
                                    </span>
                                    <h2 className="text-xl sm:text-2xl font-bold text-[#18223a]">
                                        {editingId
                                            ? '修改已提交的作品内容'
                                            : '上传你的工坊实践成果'}
                                    </h2>
                                </div>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={() => resetEditor(data.user.teamName || '')}
                                        className="px-4 py-1.5 rounded-full bg-[#f1f5fb] text-xs font-semibold text-[#4b5870] hover:text-[#18223a]"
                                    >
                                        取消编辑，改为新建
                                    </button>
                                )}
                            </div>

                            {workError && (
                                <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium">
                                    {workError}
                                </div>
                            )}
                            {workSuccess && (
                                <div className="mb-5 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 font-medium">
                                    {workSuccess}
                                </div>
                            )}

                            <form onSubmit={handleSubmitWork} className="space-y-6">
                                {/* Mode & Category Row */}
                                <div className="grid lg:grid-cols-12 gap-5">
                                    <div className="lg:col-span-4">
                                        <label className="block text-xs font-semibold text-[#18223a] mb-2">
                                            提交身份
                                        </label>
                                        <div className="grid grid-cols-2 gap-1.5 bg-[#f1f5fb] p-1 rounded-2xl">
                                            <button
                                                type="button"
                                                onClick={() => setIsGroup(true)}
                                                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                                                    isGroup
                                                        ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white shadow-sm'
                                                        : 'text-[#4b5870] hover:text-[#18223a]'
                                                }`}
                                            >
                                                代表小组提交
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setIsGroup(false)}
                                                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                                                    !isGroup
                                                        ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white shadow-sm'
                                                        : 'text-[#4b5870] hover:text-[#18223a]'
                                                }`}
                                            >
                                                个人独立提交
                                            </button>
                                        </div>
                                    </div>

                                    <div className="lg:col-span-8">
                                        <label className="block text-xs font-semibold text-[#18223a] mb-2">
                                            成果分类
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {WORK_CATEGORY_OPTIONS.map(cat => {
                                                const active = category === cat.id
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => setCategory(cat.id)}
                                                        className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                                                            active
                                                                ? `bg-gradient-to-r ${cat.pillColor} text-white shadow-md`
                                                                : 'bg-[#f5f8ff] text-[#4b5870] border border-[#0071e3]/15 hover:border-[#0071e3]/40'
                                                        }`}
                                                    >
                                                        {cat.label}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Group Info (only when isGroup === true) */}
                                {isGroup && (
                                    <div className="grid sm:grid-cols-2 gap-4 rounded-2xl bg-[#f6f9ff] border border-[#0071e3]/15 p-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                小组名称 <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={teamName}
                                                onChange={e => setTeamName(e.target.value)}
                                                placeholder="例：第 01 组 · 瓷韵映像小队"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3]"
                                                required={isGroup}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                组员姓名（用 / 分隔，方便一同登记平时分）
                                            </label>
                                            <input
                                                type="text"
                                                value={members}
                                                onChange={e => setMembers(e.target.value)}
                                                placeholder="例：张三 / 李四 / 王五"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3]"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Title */}
                                <div>
                                    <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                        作品标题 <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                        placeholder={
                                            category === 'video'
                                                ? '例：《一分钟看懂“雨过天青”：汝窑天青釉英文推介》'
                                                : category === 'research'
                                                  ? '例：《走进汝瓷工坊：非遗烧制技艺与海外传播调研》'
                                                  : category === 'ai-work'
                                                    ? '例：《用 AI 讲好汝瓷故事：双语宣讲与英文文案创作》'
                                                    : '例：《非遗出海赋能职业蓝图：职规赛备赛作品集》'
                                        }
                                        className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        required
                                    />
                                </div>

                                {/* Category-Specific Tailored Fields */}
                                {category === 'video' && (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                视频播放外链（推荐 B 站视频链接或 BV 号，支持展厅直播）
                                            </label>
                                            <input
                                                type="text"
                                                value={videoUrl}
                                                onChange={e => setVideoUrl(e.target.value)}
                                                placeholder="例：https://www.bilibili.com/video/BV1xxxxxxxxx"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                小组运营社媒账号 / 平台说明
                                            </label>
                                            <input
                                                type="text"
                                                value={socialPlatform}
                                                onChange={e => setSocialPlatform(e.target.value)}
                                                placeholder="例：小红书 / YouTube / 抖音英文号 @RuKilnStory"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                )}

                                {category === 'research' && (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                调研企业 / 工坊地点
                                            </label>
                                            <input
                                                type="text"
                                                value={location}
                                                onChange={e => setLocation(e.target.value)}
                                                placeholder="例：汝州本土汝瓷工坊 / 汝瓷小镇技艺展馆"
                                                className="w-full rounded-xl border border-[#0891b2]/25 bg-[#f4fbfc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0891b2] focus:bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                调研核心发现（每行写一条，建议 2~3 条）
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={findingsText}
                                                onChange={e => setFindingsText(e.target.value)}
                                                placeholder={'海外藏家最关注蝉翼开片成因与玛瑙入釉工艺\n整理出 12 组工坊实景图与地道英文解说词'}
                                                className="w-full rounded-2xl border border-[#0891b2]/25 bg-[#f4fbfc] px-4 py-3 text-sm focus:outline-none focus:border-[#0891b2] focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                )}

                                {category === 'ai-work' && (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                AI 提示词（Prompt）亮点（选填）
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={promptSnippet}
                                                onChange={e => setPromptSnippet(e.target.value)}
                                                placeholder="例：[Role]: Ru Kiln Cultural Ambassador · [Tone]: Warm & Poetic..."
                                                className="w-full rounded-2xl border border-[#5856d6]/25 bg-[#f7f6ff] px-3.5 py-2.5 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#5856d6] focus:bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                英文宣讲 / 作品高光摘录
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={englishHighlight}
                                                onChange={e => setEnglishHighlight(e.target.value)}
                                                placeholder="粘贴你最满意的一段英文宣讲词或英文外贸文案..."
                                                className="w-full rounded-2xl border border-[#5856d6]/25 bg-[#f7f6ff] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5856d6] focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                )}

                                {category === 'competition' && (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                对接赛事名称
                                            </label>
                                            <input
                                                type="text"
                                                value={competitionName}
                                                onChange={e => setCompetitionName(e.target.value)}
                                                placeholder="例：大学生职业规划大赛 / 外研社·国才杯"
                                                className="w-full rounded-xl border border-[#f97316]/30 bg-[#fffaf5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#f97316] focus:bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                参赛演讲 / 作品英文金句（选填）
                                            </label>
                                            <input
                                                type="text"
                                                value={englishHighlight}
                                                onChange={e => setEnglishHighlight(e.target.value)}
                                                placeholder="例：Bridging 900 years of Ru Kiln heritage with global audiences."
                                                className="w-full rounded-xl border border-[#f97316]/30 bg-[#fffaf5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#f97316] focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Summary & Reflection */}
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            作品简介与创作过程
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={summary}
                                            onChange={e => setSummary(e.target.value)}
                                            placeholder="简单介绍你们做了什么、用了哪些 originru.com 素材或 AI 工具..."
                                            className="w-full rounded-2xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            实践感悟与收获（上墙展示时会重点呈现）
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={reflection}
                                            onChange={e => setReflection(e.target.value)}
                                            placeholder="写下你或小组成员最真实的成长体会..."
                                            className="w-full rounded-2xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                        />
                                    </div>
                                </div>

                                {/* Media & Attachment Uploaders */}
                                <div className="grid lg:grid-cols-2 gap-5 pt-1">
                                    {/* Photo uploader */}
                                    <div className="rounded-2xl bg-[#f8fbff] border border-dashed border-[#0071e3]/30 p-4 space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <div className="text-xs font-bold text-[#18223a]">
                                                    📷 上传现场照片 / 作品截图（最多 3 张）
                                                </div>
                                                <div className="text-[11px] text-[#64748b]">
                                                    支持手机相册直选，自动高清压缩加速上传
                                                </div>
                                            </div>
                                            <label className="px-3.5 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0062c4] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                                                {uploadingImg ? '上传中...' : '+ 选择图片'}
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    multiple
                                                    disabled={uploadingImg || images.length >= 3}
                                                    onChange={handleImageUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>

                                        {images.length > 0 && (
                                            <div className="grid grid-cols-3 gap-2.5 pt-1">
                                                {images.map((img, idx) => (
                                                    <div
                                                        key={img.url + idx}
                                                        className="rounded-xl bg-white border border-black/[0.08] p-1.5 space-y-1.5"
                                                    >
                                                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#eef2f8]">
                                                            <img
                                                                src={img.url}
                                                                alt={img.caption || img.filename}
                                                                className="w-full h-full object-cover"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setImages(prev =>
                                                                        prev.filter(
                                                                            (_, i) => i !== idx
                                                                        )
                                                                    )
                                                                }
                                                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white text-[10px] flex items-center justify-center hover:bg-rose-600"
                                                                title="删除图片"
                                                            >
                                                                ×
                                                            </button>
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={img.caption}
                                                            onChange={e =>
                                                                setImages(prev =>
                                                                    prev.map((item, i) =>
                                                                        i === idx
                                                                            ? {
                                                                                  ...item,
                                                                                  caption:
                                                                                      e.target
                                                                                          .value,
                                                                              }
                                                                            : item
                                                                    )
                                                                )
                                                            }
                                                            placeholder="图注(选填)"
                                                            className="w-full text-[11px] px-2 py-1 rounded-md border border-black/[0.08] bg-[#fafcff]"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Document attachment uploader */}
                                    <div className="rounded-2xl bg-[#f8f7ff] border border-dashed border-[#5856d6]/30 p-4 space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <div className="text-xs font-bold text-[#18223a]">
                                                    📄 上传调研报告 / Word / PDF / PPT（最多 2 份）
                                                </div>
                                                <div className="text-[11px] text-[#64748b]">
                                                    支持 .pdf / .doc / .docx / .ppt / .pptx / .zip（≤ 12MB）
                                                </div>
                                            </div>
                                            <label className="px-3.5 py-1.5 rounded-full bg-[#5856d6] hover:bg-[#4947c4] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                                                {uploadingDoc ? '上传中...' : '+ 上传附件'}
                                                <input
                                                    type="file"
                                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.zip"
                                                    disabled={uploadingDoc || attachments.length >= 2}
                                                    onChange={handleDocUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>

                                        {attachments.length > 0 && (
                                            <div className="space-y-2 pt-1">
                                                {attachments.map((att, idx) => (
                                                    <div
                                                        key={att.url + idx}
                                                        className="flex items-center justify-between gap-2 bg-white rounded-xl border border-[#5856d6]/15 px-3 py-2 text-xs"
                                                    >
                                                        <div className="truncate">
                                                            <span className="font-semibold text-[#18223a]">
                                                                {att.filename}
                                                            </span>
                                                            {att.size > 0 && (
                                                                <span className="text-[11px] text-[#64748b] ml-2">
                                                                    {formatBytes(att.size)}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setAttachments(prev =>
                                                                    prev.filter((_, i) => i !== idx)
                                                                )
                                                            }
                                                            className="text-rose-500 hover:text-rose-700 font-semibold flex-shrink-0"
                                                        >
                                                            移除
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Submit Button Row */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                    <p className="text-xs text-[#64748b]">
                                        提交后老师将在后台查阅批改；未上墙前你随时可以重新编辑完善。
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={submittingWork || uploadingImg || uploadingDoc}
                                        className="px-8 py-3 rounded-full bg-gradient-to-r from-[#0071e3] via-[#4f46e5] to-[#0891b2] hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-[#0071e3]/25 transition-all"
                                    >
                                        {submittingWork
                                            ? '正在提交...'
                                            : editingId
                                              ? '保存作品修改'
                                              : '提交作品到天青出海工坊 ›'}
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* 3. My Submitted Works & Teacher Reviews */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-[#18223a]">
                                    我的作品与点评记录（{data.progress.works.length}）
                                </h2>
                                <Link
                                    href="/reform/showcase"
                                    className="text-xs sm:text-sm font-semibold text-[#0071e3] hover:underline"
                                >
                                    去精彩成果展厅看看 ›
                                </Link>
                            </div>

                            {data.progress.works.length === 0 ? (
                                <div className="bg-white rounded-3xl p-10 border border-[#0071e3]/12 text-center space-y-2">
                                    <p className="text-sm font-semibold text-[#18223a]">
                                        还没有提交过作品哦
                                    </p>
                                    <p className="text-xs text-[#64748b]">
                                        在上方选择分类并提交你的第一条英文短视频、企业调研报告或 AI 宣讲作品吧！
                                    </p>
                                </div>
                            ) : (
                                <div className="grid lg:grid-cols-2 gap-5">
                                    {data.progress.works.map(work => (
                                        <article
                                            key={work.id}
                                            className="bg-white rounded-3xl p-6 border border-[#0071e3]/15 shadow-sm flex flex-col justify-between gap-4"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="px-2.5 py-0.5 rounded-full bg-[#eef5ff] text-[#0071e3] text-[11px] font-semibold">
                                                            {CATEGORY_LABEL_MAP[work.category]}
                                                        </span>
                                                        <span className="px-2.5 py-0.5 rounded-full bg-[#f3efff] text-[#5856d6] text-[11px] font-semibold">
                                                            {work.isGroup
                                                                ? `小组 · ${work.teamName}`
                                                                : '个人提交'}
                                                        </span>
                                                    </div>

                                                    {work.published ? (
                                                        <Link
                                                            href={`/reform/showcase?cat=${work.category}`}
                                                            className="px-3 py-0.5 rounded-full bg-gradient-to-r from-[#f97316] to-[#eab308] text-white text-[11px] font-semibold shadow-sm"
                                                        >
                                                            ★ 已登上精彩成果展厅 ›
                                                        </Link>
                                                    ) : work.score !== null ? (
                                                        <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                                            已点评 · {work.score} 分
                                                        </span>
                                                    ) : (
                                                        <span className="px-3 py-0.5 rounded-full bg-[#f1f5f9] text-[#64748b] text-[11px] font-semibold">
                                                            待老师评阅
                                                        </span>
                                                    )}
                                                </div>

                                                <div>
                                                    <h3 className="text-base sm:text-lg font-bold text-[#18223a]">
                                                        {work.title}
                                                    </h3>
                                                    <p className="text-[11px] text-[#64748b] mt-0.5">
                                                        {work.members ? `组员：${work.members} · ` : ''}
                                                        更新于{' '}
                                                        {new Date(work.updatedAt).toLocaleString(
                                                            'zh-CN'
                                                        )}
                                                    </p>
                                                </div>

                                                {work.summary && (
                                                    <p className="text-xs sm:text-sm text-[#4b5870] leading-relaxed">
                                                        {work.summary}
                                                    </p>
                                                )}

                                                {work.videoUrl && (
                                                    <a
                                                        href={work.videoUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0071e3] hover:underline break-all"
                                                    >
                                                        ▶ 视频外链：{work.videoUrl}
                                                    </a>
                                                )}

                                                {work.images.length > 0 && (
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {work.images.map((img, i) => (
                                                            <a
                                                                key={img.url + i}
                                                                href={img.url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="block rounded-xl overflow-hidden border border-black/[0.06] aspect-[4/3] bg-[#f1f5f9]"
                                                            >
                                                                <img
                                                                    src={img.url}
                                                                    alt={img.caption || work.title}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </a>
                                                        ))}
                                                    </div>
                                                )}

                                                {work.attachments.length > 0 && (
                                                    <div className="flex flex-wrap gap-2">
                                                        {work.attachments.map((att, i) => (
                                                            <a
                                                                key={att.url + i}
                                                                href={att.url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f5f3ff] text-[#4f46e5] text-xs font-semibold border border-[#5856d6]/20 hover:bg-[#ebe7ff]"
                                                            >
                                                                📄 {att.filename}
                                                            </a>
                                                        ))}
                                                    </div>
                                                )}

                                                {work.teacherFeedback && (
                                                    <div className="rounded-2xl bg-[#eef6ff] border border-[#0071e3]/20 p-3.5 text-xs text-[#18223a]">
                                                        <span className="font-bold text-[#0071e3]">
                                                            导师评语
                                                            {work.score !== null
                                                                ? `（${work.score}分）`
                                                                : ''}
                                                            ：
                                                        </span>
                                                        {work.teacherFeedback}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs">
                                                {work.published ? (
                                                    <span className="text-[#64748b]">
                                                        已推荐登上展厅展示，如需修改请联系老师
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStartEdit(work)}
                                                            className="font-semibold text-[#0071e3] hover:underline"
                                                        >
                                                            编辑修改
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteWork(work.id)
                                                            }
                                                            className="font-semibold text-rose-500 hover:underline"
                                                        >
                                                            删除
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </div>
    )
}
