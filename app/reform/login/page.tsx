'use client'

import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ReformSubNav from '@/components/ReformSubNav'
import type { PublicStudentUser } from '@/lib/reform-storage'

function ReformLoginInner() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [mode, setMode] = useState<'login' | 'register'>('login')
    const [existingUser, setExistingUser] = useState<PublicStudentUser | null>(null)

    // Shared / login fields
    const [studentId, setStudentId] = useState('')
    const [password, setPassword] = useState('')

    // Register / activate fields
    const [name, setName] = useState('')
    const [className, setClassName] = useState('')
    const [englishTeacher, setEnglishTeacher] = useState('')
    const [teamName, setTeamName] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [lookupLoading, setLookupLoading] = useState(false)
    const [notice, setNotice] = useState('')
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (searchParams.get('tab') === 'register') {
            setMode('register')
        }
        const prefillSid = searchParams.get('studentId')
        if (prefillSid) setStudentId(prefillSid)
    }, [searchParams])

    useEffect(() => {
        fetch('/api/reform/auth/me', { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : { user: null }))
            .then(data => {
                if (data?.user) setExistingUser(data.user)
            })
            .catch(() => {})
    }, [])

    const handleLookupProfile = async () => {
        if (!studentId.trim()) {
            setError('请先输入学号再读取前测资料')
            return
        }
        setLookupLoading(true)
        setError('')
        setNotice('')
        try {
            const res = await fetch(
                `/api/reform/survey?studentId=${encodeURIComponent(studentId.trim())}&phase=pre`
            )
            const data = await res.json()
            if (data.hasAccount) {
                setNotice('该学号已经开通账号，请切换到「成员登录」直接输入密码即可。')
            } else if (data.found && data.record) {
                setName(data.record.name || '')
                setClassName(data.record.className || '')
                setEnglishTeacher(data.record.englishTeacher || '')
                setNotice('已自动读取你的前测资料，设置一个 6 位以上登录密码即可激活空间！')
            } else {
                setNotice('未查到该学号的前测问卷，可直接填写下方资料开通空间。')
            }
        } catch {
            setError('读取资料失败，请手动填写')
        } finally {
            setLookupLoading(false)
        }
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setNotice('')
        if (!studentId.trim() || !password) {
            setError('请输入学号和登录密码')
            return
        }
        setSubmitting(true)
        try {
            const res = await fetch('/api/reform/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: studentId.trim(),
                    password,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                if (data.needsActivation) {
                    setMode('register')
                    setPassword('')
                    setConfirmPassword('')
                    if (data.profile) {
                        setName(data.profile.name || '')
                        setClassName(data.profile.className || '')
                        setEnglishTeacher(data.profile.englishTeacher || '')
                        setNotice(
                            '已找到你的学情前测档案！请直接设置个人空间登录密码完成首次激活。'
                        )
                    } else {
                        setNotice(data.error || '请填写资料并设置密码完成首次注册。')
                    }
                    return
                }
                setError(data.error || '登录失败，请检查学号和密码')
                return
            }
            window.dispatchEvent(new Event('reform-auth-changed'))
            router.push('/reform/me')
        } catch {
            setError('网络请求异常，请稍后重试')
        } finally {
            setSubmitting(false)
        }
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setNotice('')

        if (!studentId.trim() || !name.trim() || !className.trim() || !englishTeacher.trim()) {
            setError('请完整填写学号、姓名、专业班级和任课英语老师')
            return
        }
        if (password.length < 6) {
            setError('登录密码至少需要 6 位字符')
            return
        }
        if (password !== confirmPassword) {
            setError('两次输入的密码不一致，请重新确认')
            return
        }

        setSubmitting(true)
        try {
            const res = await fetch('/api/reform/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: studentId.trim(),
                    name: name.trim(),
                    className: className.trim(),
                    englishTeacher: englishTeacher.trim(),
                    teamName: teamName.trim(),
                    password,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                setError(data.error || '激活失败，请检查填写内容')
                return
            }
            window.dispatchEvent(new Event('reform-auth-changed'))
            router.push('/reform/me')
        } catch {
            setError('网络请求异常，请稍后重试')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f4f8ff] via-[#f9fbff] to-[#f4f6fb] text-[#18223a]">
            <ReformSubNav />

            <div className="container-narrow py-12 sm:py-16">
                {existingUser ? (
                    <div className="max-w-lg mx-auto bg-white rounded-[28px] p-8 border border-[#0071e3]/15 shadow-lg shadow-[#0071e3]/5 text-center space-y-5">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#0071e3] via-[#5856d6] to-[#06b6d4] text-white flex items-center justify-center text-xl font-bold shadow-md">
                            {existingUser.name.slice(0, 1)}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-[#18223a]">
                                你已登录，{existingUser.name}
                            </h1>
                            <p className="text-sm text-[#5c6a82] mt-1">
                                学号 {existingUser.studentId} · {existingUser.className}
                                {existingUser.teamName ? ` · ${existingUser.teamName}` : ''}
                            </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3 pt-2">
                            <Link
                                href="/reform/me"
                                className="px-7 py-3 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-sm font-semibold shadow-md shadow-[#0071e3]/20 hover:opacity-95 transition-all"
                            >
                                进入我的空间上传作品 ›
                            </Link>
                            <Link
                                href="/reform/showcase"
                                className="px-6 py-3 rounded-full bg-[#eef5ff] text-[#0071e3] text-sm font-semibold hover:bg-[#e1eeff] transition-all"
                            >
                                浏览精彩成果
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-lg mx-auto">
                        {/* Top Welcome Header */}
                        <div className="text-center mb-7">
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white text-xs font-semibold shadow-sm mb-3">
                                天青出海工坊 · 成员个人空间
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18223a]">
                                {mode === 'login' ? '学号登录 · 我的工坊空间' : '首次激活 · 开通个人空间'}
                            </h1>
                            <p className="text-xs sm:text-sm text-[#5c6a82] mt-2 leading-relaxed">
                                登录后可在线提交英文短视频链接、企业调研照片与报告附件、AI 宣讲作品，实时查看导师点评与上墙状态。
                            </p>
                        </div>

                        {/* Dual-Tab Card */}
                        <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-[#0071e3]/15 shadow-xl shadow-[#0071e3]/[0.06]">
                            <div className="grid grid-cols-2 gap-1.5 bg-[#f1f5fb] p-1.5 rounded-2xl mb-6">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMode('login')
                                        setError('')
                                        setNotice('')
                                    }}
                                    className={`py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                                        mode === 'login'
                                            ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white shadow-sm'
                                            : 'text-[#4b5870] hover:text-[#18223a]'
                                    }`}
                                >
                                    成员登录
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMode('register')
                                        setError('')
                                        setNotice('')
                                    }}
                                    className={`py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                                        mode === 'register'
                                            ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white shadow-sm'
                                            : 'text-[#4b5870] hover:text-[#18223a]'
                                    }`}
                                >
                                    首次激活 / 注册
                                </button>
                            </div>

                            {notice && (
                                <div className="mb-5 rounded-2xl bg-[#eef6ff] border border-[#0071e3]/20 px-4 py-3 text-xs sm:text-sm text-[#005bb5] font-medium leading-relaxed">
                                    {notice}
                                </div>
                            )}

                            {error && (
                                <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium leading-relaxed">
                                    {error}
                                </div>
                            )}

                            {mode === 'login' ? (
                                <form onSubmit={handleLogin} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            学号
                                        </label>
                                        <input
                                            type="text"
                                            value={studentId}
                                            onChange={e => setStudentId(e.target.value)}
                                            placeholder="请输入你的完整学号"
                                            className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            登录密码
                                        </label>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="请输入你设置的个人空间密码"
                                            className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-4 py-3 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#0071e3] via-[#4f46e5] to-[#0891b2] hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-[#0071e3]/25 transition-all mt-2"
                                    >
                                        {submitting ? '正在登录...' : '登录我的空间 ›'}
                                    </button>

                                    <p className="text-[11px] text-[#64748b] text-center pt-2 leading-relaxed">
                                        忘记密码？在工坊微信群联系刘可可老师，后台可为你一键重置密码。
                                    </p>
                                </form>
                            ) : (
                                <form onSubmit={handleRegister} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                            学号 <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={studentId}
                                                onChange={e => setStudentId(e.target.value)}
                                                placeholder="请输入完整学号"
                                                className="flex-1 rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white transition-all"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={handleLookupProfile}
                                                disabled={lookupLoading}
                                                className="px-3.5 py-2.5 rounded-xl bg-[#eef5ff] hover:bg-[#dfeaff] text-xs font-semibold text-[#0071e3] whitespace-nowrap transition-colors"
                                            >
                                                {lookupLoading ? '读取中...' : '读取前测资料'}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                真实姓名 <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={e => setName(e.target.value)}
                                                placeholder="例：张三"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white"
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
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                任课英语老师 <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={englishTeacher}
                                                onChange={e => setEnglishTeacher(e.target.value)}
                                                placeholder="填写当前英语老师姓名"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                                required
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
                                                placeholder="例：瓷韵映像小队（可后期再填）"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                设置登录密码 <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="password"
                                                value={password}
                                                onChange={e => setPassword(e.target.value)}
                                                placeholder="至少 6 位字符"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-[#18223a] mb-1.5">
                                                确认登录密码 <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={e => setConfirmPassword(e.target.value)}
                                                placeholder="再次输入密码"
                                                className="w-full rounded-xl border border-[#0071e3]/20 bg-[#f8fbff] px-3.5 py-2.5 text-sm text-[#18223a] focus:outline-none focus:border-[#0071e3] focus:bg-white"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#0071e3] via-[#4f46e5] to-[#0891b2] hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-[#0071e3]/25 transition-all mt-2"
                                    >
                                        {submitting ? '正在开通空间...' : '完成激活并进入我的空间 ›'}
                                    </button>
                                </form>
                            )}
                        </div>

                        <div className="mt-6 text-center text-xs text-[#5c6a82]">
                            还没填写开营前测？{' '}
                            <Link
                                href="/reform/survey"
                                className="text-[#0071e3] font-semibold hover:underline"
                            >
                                填前测问卷时可直接顺手设密码开通 ›
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default function ReformLoginPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#f4f8ff] flex items-center justify-center text-sm text-[#5c6a82]">
                    正在加载登录页面...
                </div>
            }
        >
            <ReformLoginInner />
        </Suspense>
    )
}
