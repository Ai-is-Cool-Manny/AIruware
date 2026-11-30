'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const navLinks = [
        { href: '/', label: '首页' },
        { href: '/course', label: '课程' },
        { href: '/vocabulary', label: '词汇' },
        { href: '/practice', label: '练习' },
        { href: '/assistant', label: 'AI助教' },
    ]

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-ruware-clay-200">
            <nav className="container-custom py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 bg-gradient-to-br from-ruware-sky-400 to-ruware-sky-600 rounded-xl flex items-center justify-center transform group-hover:scale-105 transition-transform duration-200 shadow-soft">
                            <span className="text-2xl">🏺</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-bold text-ruware-kiln-800">
                                汝瓷英语
                            </span>
                            <span className="text-xs text-ruware-kiln-500 hidden sm:block">
                                Ru Ware English
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="px-4 py-2 text-ruware-kiln-600 hover:text-ruware-sky-600 font-medium transition-colors duration-200 rounded-lg hover:bg-ruware-sky-50"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* CTA Button */}
                    <div className="hidden md:block">
                        <Link
                            href="/course"
                            className="bg-ruware-sky-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-soft hover:bg-ruware-sky-600 hover:shadow-soft-lg transform hover:-translate-y-0.5 transition-all duration-200"
                        >
                            开始学习
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="md:hidden p-2 rounded-xl hover:bg-ruware-clay-100 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <svg
                            className="w-6 h-6 text-ruware-kiln-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            {isMenuOpen ? (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            ) : (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden mt-4 py-4 border-t border-ruware-clay-200 animate-fade-in">
                        <div className="flex flex-col gap-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-3 text-ruware-kiln-600 hover:text-ruware-sky-600 hover:bg-ruware-sky-50 font-medium transition-colors duration-200 rounded-xl"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <Link
                                href="/course"
                                onClick={() => setIsMenuOpen(false)}
                                className="mt-2 bg-ruware-sky-500 text-white px-4 py-3 rounded-xl font-semibold text-center"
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
