'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import type { PublicStudentUser } from '@/lib/reform-storage'

const TABS = [
    { href: '/reform', label: '专区总览', exact: true },
    { href: '/reform/survey', label: '学情前测问卷', exact: false },
    { href: '/reform/showcase', label: '精彩成果', exact: false },
]

export default function ReformSubNav() {
    const pathname = usePathname()
    const [user, setUser] = useState<PublicStudentUser | null>(null)
    const [authLoaded, setAuthLoaded] = useState(false)

    const refreshUser = useCallback(() => {
        fetch('/api/reform/auth/me', { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : { user: null }))
            .then(data => {
                setUser(data?.user || null)
                setAuthLoaded(true)
            })
            .catch(() => {
                setUser(null)
                setAuthLoaded(true)
            })
    }, [])

    useEffect(() => {
        refreshUser()
        const onAuthChanged = () => refreshUser()
        window.addEventListener('reform-auth-changed', onAuthChanged)
        return () => window.removeEventListener('reform-auth-changed', onAuthChanged)
    }, [refreshUser])

    const isLoginActive = pathname?.startsWith('/reform/login')
    const isMeActive = pathname?.startsWith('/reform/me')

    return (
        <div className="sticky top-[57px] z-40 bg-gradient-to-r from-[#eef5ff]/95 via-white/95 to-[#f3efff]/95 backdrop-blur-xl border-b border-[#0071e3]/15 shadow-[0_4px_20px_-10px_rgba(0,113,227,0.18)]">
            <div className="container-custom py-3 flex items-center justify-between gap-3 overflow-x-auto scrollbar-hide">
                {/* Vibrant Apple Youthful Brand Badge — NO "2026校级重点教改专区" */}
                <Link
                    href="/reform"
                    className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0071e3] via-[#4f46e5] to-[#06b6d4] text-white shadow-md shadow-[#0071e3]/25 hover:shadow-lg hover:shadow-[#4f46e5]/30 hover:-translate-y-0.5 transition-all flex-shrink-0"
                >
                    <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                    <span className="text-xs sm:text-sm font-semibold tracking-wide">
                        天青出海工坊
                    </span>
                </Link>

                {/* Youthful Apple Pill Navigation + Right-Side Member Auth Pill (NO admin tab) */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
                    <nav className="flex items-center gap-1 bg-white/90 p-1 rounded-full border border-[#0071e3]/15 shadow-sm">
                        {TABS.map(tab => {
                            const isActive = tab.exact
                                ? pathname === tab.href
                                : pathname?.startsWith(tab.href)
                            return (
                                <Link
                                    key={tab.href}
                                    href={tab.href}
                                    className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] transition-all whitespace-nowrap ${
                                        isActive
                                            ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white font-semibold shadow-md shadow-[#0071e3]/25'
                                            : 'text-[#3b4a62] hover:text-[#0071e3] hover:bg-[#eef5ff] font-medium'
                                    }`}
                                >
                                    {tab.label}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Student Login / My Space Pill */}
                    {authLoaded && user ? (
                        <Link
                            href="/reform/me"
                            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap border ${
                                isMeActive
                                    ? 'bg-gradient-to-r from-[#0071e3] via-[#5856d6] to-[#06b6d4] text-white border-transparent shadow-md shadow-[#0071e3]/25'
                                    : 'bg-white text-[#18223a] border-[#0071e3]/25 hover:border-[#0071e3] hover:bg-[#eef5ff] shadow-sm'
                            }`}
                        >
                            <span
                                className={`w-2 h-2 rounded-full ${
                                    isMeActive ? 'bg-white' : 'bg-emerald-500'
                                }`}
                            />
                            <span>{user.name} · 我的空间</span>
                        </Link>
                    ) : (
                        <Link
                            href="/reform/login"
                            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap border ${
                                isLoginActive
                                    ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white border-transparent shadow-md shadow-[#0071e3]/25'
                                    : 'bg-white text-[#0071e3] border-[#0071e3]/25 hover:bg-[#eef5ff] shadow-sm'
                            }`}
                        >
                            <span>成员登录</span>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    )
}
