'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
    { href: '/reform', label: '专区总览', exact: true },
    { href: '/reform/survey', label: '学情前测问卷', exact: false },
    { href: '/reform/tasks', label: '工单实战与平时分', exact: false },
    { href: '/reform/admin', label: '教师数据后台', exact: false },
]

export default function ReformSubNav() {
    const pathname = usePathname()

    return (
        <div className="bg-white/90 backdrop-blur-md border-b border-black/[0.06] sticky top-[57px] z-40">
            <div className="container-custom py-2.5 flex items-center justify-between gap-4 overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef7f9] text-[#3d7d7f] text-xs font-semibold border border-[#c4dfe8]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4c879d]" />
                        天青出海工坊
                    </span>
                    <span className="hidden lg:inline text-xs text-[#86868b]">
                        2026 校级重点教改专区
                    </span>
                </div>

                <nav className="flex items-center gap-1 bg-[#f5f5f7] p-1 rounded-full flex-shrink-0">
                    {TABS.map(tab => {
                        const isActive = tab.exact
                            ? pathname === tab.href
                            : pathname?.startsWith(tab.href)
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all whitespace-nowrap ${
                                    isActive
                                        ? 'bg-white text-[#1d1d1f] shadow-sm'
                                        : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                                }`}
                            >
                                {tab.label}
                            </Link>
                        )
                    })}
                </nav>
            </div>
        </div>
    )
}
