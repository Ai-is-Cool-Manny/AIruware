'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import BrandLogo from '@/components/BrandLogo'

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const pathname = usePathname()

    const navLinks = [
        { href: '/', label: '首页' },
        { href: '/course', label: '课程' },
        { href: '/vocabulary', label: '词汇' },
        { href: '/practice', label: '练习' },
        { href: '/assistant', label: 'AI助教' },
        { href: '/reform', label: '教改专区', highlight: true },
    ]

    return (
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.06]">
            <nav className="container-custom py-3">
                <div className="flex items-center justify-between gap-4">
                    <Link href="/" className="min-w-0">
                        <BrandLogo size="md" />
                    </Link>

                    {/* Desktop Navigation - Apple style */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(link => {
                            const isActive =
                                link.href === '/'
                                    ? pathname === '/'
                                    : pathname?.startsWith(link.href)
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`px-3.5 py-1.5 text-[13px] font-medium transition-all rounded-full ${
                                        link.highlight
                                            ? isActive
                                                ? 'bg-gradient-to-r from-[#0071e3] to-[#5856d6] text-white shadow-sm shadow-[#0071e3]/25'
                                                : 'text-[#0071e3] bg-[#eef5ff] hover:bg-[#e0eeff] border border-[#0071e3]/20'
                                            : isActive
                                              ? 'text-[#1d1d1f] bg-black/[0.06]'
                                              : 'text-[#1d1d1f]/80 hover:text-[#1d1d1f] hover:bg-black/[0.04]'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            )
                        })}
                    </div>

                    {/* CTA Button */}
                    <div className="hidden md:block flex-shrink-0">
                        <Link
                            href="/course"
                            className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#1d1d1f] text-white text-xs font-medium hover:bg-black transition-all"
                        >
                            开始学习
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="md:hidden p-2 rounded-full hover:bg-black/[0.05] transition-colors"
                        aria-label="Toggle menu"
                    >
                        <svg
                            className="w-5 h-5 text-[#1d1d1f]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            {isMenuOpen ? (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.8}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            ) : (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.8}
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden mt-3 pt-3 pb-2 border-t border-black/[0.06] animate-fade-in">
                        <div className="flex flex-col gap-1">
                            {navLinks.map(link => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-3 py-2.5 text-sm text-[#1d1d1f]/80 hover:text-[#1d1d1f] hover:bg-black/[0.04] font-medium rounded-xl"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <Link
                                href="/course"
                                onClick={() => setIsMenuOpen(false)}
                                className="mt-2 bg-[#1d1d1f] text-white px-4 py-2.5 rounded-full text-sm font-medium text-center"
                            >
                                开始学习
                            </Link>
                        </div>
                    </div>
                )}
            </nav>
        </header>
    )
}
