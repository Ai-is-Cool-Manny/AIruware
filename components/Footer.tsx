import Link from 'next/link'
import BrandLogo from '@/components/BrandLogo'

export default function Footer() {
    const currentYear = new Date().getFullYear()

    const footerLinks = {
        product: [
            { label: '课程目录', href: '/course' },
            { label: '专业词汇库', href: '/vocabulary' },
            { label: '练习中心', href: '/practice' },
        ],
        resources: [
            { label: 'AI 智能助教', href: '/assistant' },
            { label: '互动题库', href: '/practice/exercises' },
            { label: '天青出海工坊 · 教改专区', href: '/reform' },
            { label: '精彩成果展厅', href: '/reform/showcase' },
        ],
    }

    return (
        <footer className="bg-[#f5f5f7] border-t border-black/[0.06] mt-16">
            <div className="container-custom py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand Section */}
                    <div className="md:col-span-2">
                        <div className="mb-4">
                            <BrandLogo size="md" showSubtitle={false} />
                        </div>
                        <p className="text-[#6e6e73] text-xs sm:text-sm leading-relaxed max-w-md">
                            融汇宋代天青雅韵与人工智能教学科技，以沉浸式双语精读、自然语音伴读与智能对话，让中华陶瓷之美走向世界。
                        </p>
                    </div>

                    {/* Product Links */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1d1d1f] mb-4">
                            学习内容
                        </h3>
                        <ul className="space-y-2.5">
                            {footerLinks.product.map(link => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-[#6e6e73] hover:text-[#1d1d1f] transition-colors text-xs sm:text-sm"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Resources Links */}
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1d1d1f] mb-4">
                            智能工具
                        </h3>
                        <ul className="space-y-2.5">
                            {footerLinks.resources.map(link => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-[#6e6e73] hover:text-[#1d1d1f] transition-colors text-xs sm:text-sm"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-black/[0.08] mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-[#86868b] text-xs">
                        © {currentYear} AI时代汝瓷英语智能教学平台. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-xs text-[#6e6e73] tracking-wider">
                        <span>一抹天青传千载</span>
                        <span className="text-[#0071e3]">·</span>
                        <span>万象雅言通四海</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
