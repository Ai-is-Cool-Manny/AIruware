import Link from 'next/link'

export default function Footer() {
    const currentYear = new Date().getFullYear()

    const footerLinks = {
        product: [
            { label: '课程目录', href: '/course' },
            { label: '词汇库', href: '/vocabulary' },
            { label: '互动练习', href: '/practice' },
        ],
        resources: [
            { label: 'AI助教', href: '/assistant' },
            { label: '学习指南', href: '/guide' },
            { label: '常见问题', href: '/faq' },
        ],
    }

    return (
        <footer className="bg-ruware-clay-200 border-t border-ruware-clay-300 mt-16">
            <div className="container-custom py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand Section */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-ruware-sky-400 to-ruware-sky-600 rounded-xl flex items-center justify-center shadow-soft">
                                <span className="text-2xl">🏺</span>
                            </div>
                            <div>
                                <span className="text-lg font-bold text-ruware-kiln-800">汝瓷英语</span>
                                <span className="text-xs text-ruware-kiln-500 ml-2">Ru Ware English</span>
                            </div>
                        </div>
                        <p className="text-ruware-kiln-600 text-sm leading-relaxed max-w-md">
                            融合AI技术与中国传统汝瓷文化的创新英语学习平台。
                            通过沉浸式学习体验，让您在掌握英语的同时，深入了解千年陶瓷艺术。
                        </p>

                        {/* AI Badge */}
                        <div className="mt-6 inline-flex items-center gap-2 bg-ruware-sky-100 text-ruware-sky-700 px-4 py-2 rounded-full text-sm font-medium">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            AI驱动 × 文化传承
                        </div>
                    </div>

                    {/* Product Links */}
                    <div>
                        <h3 className="font-semibold text-ruware-kiln-800 mb-4">学习内容</h3>
                        <ul className="space-y-3">
                            {footerLinks.product.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-ruware-kiln-600 hover:text-ruware-sky-600 transition-colors duration-200 text-sm"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Resources Links */}
                    <div>
                        <h3 className="font-semibold text-ruware-kiln-800 mb-4">学习资源</h3>
                        <ul className="space-y-3">
                            {footerLinks.resources.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-ruware-kiln-600 hover:text-ruware-sky-600 transition-colors duration-200 text-sm"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-ruware-clay-300 mt-10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-ruware-kiln-500 text-sm">
                        © {currentYear} 汝瓷英语 Ru Ware English. 保留所有权利.
                    </p>
                    <div className="flex items-center gap-2 text-sm text-ruware-kiln-500">
                        <span>传承千年文化</span>
                        <span className="text-ruware-sky-400">·</span>
                        <span>掌握国际语言</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
