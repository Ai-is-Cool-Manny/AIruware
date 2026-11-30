import React from 'react'

interface BrandLogoProps {
    size?: 'sm' | 'md' | 'lg'
    showSubtitle?: boolean
}

export default function BrandLogo({
    size = 'md',
    showSubtitle = true,
}: BrandLogoProps) {
    const boxSize =
        size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9'

    return (
        <div className="flex items-center gap-3 group">
            <div
                className={`${boxSize} relative rounded-xl overflow-hidden bg-[#07090b] ring-1 ring-black/10 shadow-sm flex-shrink-0 transition-transform duration-300 group-hover:scale-105`}
            >
                <img
                    src="/images/ru-ware-vase.jpg"
                    alt="AI时代汝瓷英语智能教学平台 Logo"
                    className="w-full h-full object-cover object-center scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10 pointer-events-none" />
            </div>
            <div className="flex flex-col min-w-0">
                <span className="text-sm sm:text-[15px] font-semibold tracking-tight text-[#1d1d1f] truncate">
                    AI时代汝瓷英语智能教学平台
                </span>
                {showSubtitle && (
                    <span className="text-[11px] tracking-wide text-[#6e6e73] hidden sm:block truncate">
                        Ru Ware English · AI Learning Studio
                    </span>
                )}
            </div>
        </div>
    )
}
