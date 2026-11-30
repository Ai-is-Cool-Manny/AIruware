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
        size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-10 h-10'

    return (
        <div className="flex items-center gap-3 group">
            <div
                className={`${boxSize} flex-shrink-0 transition-transform duration-300 group-hover:scale-105`}
            >
                <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full drop-shadow-sm"
                >
                    <defs>
                        <linearGradient id="ruBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#f3f9fb" />
                            <stop offset="100%" stopColor="#d9edf4" />
                        </linearGradient>
                        <linearGradient id="ruVase" x1="22" y1="10" x2="44" y2="54" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#c4e6f0" />
                            <stop offset="48%" stopColor="#86c3d6" />
                            <stop offset="100%" stopColor="#5696ad" />
                        </linearGradient>
                        <linearGradient id="ruShine" x1="25" y1="16" x2="33" y2="48" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.78" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <rect
                        x="2"
                        y="2"
                        width="60"
                        height="60"
                        rx="16"
                        fill="url(#ruBg)"
                        stroke="#c4dfe8"
                        strokeWidth="1.5"
                    />
                    <path
                        d="M24.5 11.5C24.5 10.6 25.4 10 26.8 10H37.2C38.6 10 39.5 10.6 39.5 11.5C39.5 12.6 38.1 13.4 36.8 14.2C35.7 14.9 35.4 16.4 35.6 19.2C35.9 23.4 38.2 26.8 41.2 31.2C43.9 35.1 45.2 38.8 44.8 42.6C44.4 46.8 41.7 50.1 38.2 51.4V53.2C38.2 53.8 37.6 54.2 36.8 54.2H27.2C26.4 54.2 25.8 53.8 25.8 53.2V51.4C22.3 50.1 19.6 46.8 19.2 42.6C18.8 38.8 20.1 35.1 22.8 31.2C25.8 26.8 28.1 23.4 28.4 19.2C28.6 16.4 28.3 14.9 27.2 14.2C25.9 13.4 24.5 12.6 24.5 11.5Z"
                        fill="url(#ruVase)"
                        stroke="#4c879d"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M28.2 22C26.5 27.5 22.8 33 22.5 39.5C22.3 43.2 23.8 46.2 26.2 47.8"
                        stroke="url(#ruShine)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                    <path
                        d="M36 33.5L33.5 37L35.8 39.8M33.5 37L30.2 38.2"
                        stroke="#ffffff"
                        strokeOpacity="0.6"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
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
