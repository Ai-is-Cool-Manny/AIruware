import React from 'react'

interface UnitBadgeIconProps {
    unit: number
    size?: 'sm' | 'md'
}

export default function UnitBadgeIcon({ unit, size = 'md' }: UnitBadgeIconProps) {
    const dim = size === 'sm' ? 'w-10 h-10 rounded-xl' : 'w-12 h-12 rounded-2xl'

    const renderGlyph = () => {
        switch (unit) {
            case 1:
                // 玉壶春瓶
                return (
                    <path
                        d="M13 6h6c0 1.4-1 2-1.2 3.2-.2 1.8 1.5 3.6 2.5 5.4 1.2 2.2 1 5.2-1.2 6.8-.5.4-.6 1.1-.6 1.6h-5c0-.5-.1-1.2-.6-1.6-2.2-1.6-2.4-4.6-1.2-6.8 1-1.8 2.7-3.6 2.5-5.4C14 8 13 7.4 13 6Z"
                        fill="#89c4d7"
                        fillOpacity="0.45"
                        stroke="#3e788e"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                )
            case 2:
                // 天青釉滴
                return (
                    <>
                        <path
                            d="M16 6.5C16 6.5 10 13.2 10 17.8a6 6 0 0 0 12 0C22 13.2 16 6.5 16 6.5Z"
                            fill="#89c4d7"
                            fillOpacity="0.45"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M13.5 18.2a2.5 2.5 0 0 0 2.5 2.5"
                            stroke="#3e788e"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </>
                )
            case 3:
                // 匠心工艺（同心拉坯轮）
                return (
                    <>
                        <circle
                            cx="16"
                            cy="16"
                            r="8.5"
                            fill="#89c4d7"
                            fillOpacity="0.35"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                        />
                        <circle cx="16" cy="16" r="4" stroke="#3e788e" strokeWidth="1.5" />
                        <circle cx="16" cy="16" r="1.3" fill="#3e788e" />
                    </>
                )
            case 4:
                // 莲花温碗
                return (
                    <>
                        <path
                            d="M7.5 14c0 4.5 3.8 7.5 8.5 7.5s8.5-3 8.5-7.5c-2.2 0-4.2 1-5.5 2.3L16 11.5l-3 4.8C11.7 15 9.7 14 7.5 14Z"
                            fill="#89c4d7"
                            fillOpacity="0.45"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                        />
                        <path d="M12.5 23h7" stroke="#3e788e" strokeWidth="1.6" strokeLinecap="round" />
                    </>
                )
            case 5:
                // 设计创新（星芒灵感）
                return (
                    <path
                        d="M16 6.5l2.2 6.8L25 15.5l-6.8 2.2L16 24.5l-2.2-6.8L7 15.5l6.8-2.2L16 6.5Z"
                        fill="#89c4d7"
                        fillOpacity="0.45"
                        stroke="#3e788e"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                )
            case 6:
                // 智能制造（智能窑炉芯片）
                return (
                    <>
                        <rect
                            x="9.5"
                            y="9.5"
                            width="13"
                            height="13"
                            rx="3"
                            fill="#89c4d7"
                            fillOpacity="0.4"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                        />
                        <path
                            d="M13 6.5v3M19 6.5v3M13 22.5v3M19 22.5v3M6.5 13h3M6.5 19h3M22.5 13h3M22.5 19h3"
                            stroke="#3e788e"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </>
                )
            case 7:
                // 国际贸易（全球经纬）
                return (
                    <>
                        <circle
                            cx="16"
                            cy="16"
                            r="8.5"
                            fill="#89c4d7"
                            fillOpacity="0.35"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                        />
                        <ellipse cx="16" cy="16" rx="3.8" ry="8.5" stroke="#3e788e" strokeWidth="1.4" />
                        <path d="M8 16h16" stroke="#3e788e" strokeWidth="1.4" />
                    </>
                )
            case 8:
                // 鉴赏收藏（放大镜）
                return (
                    <>
                        <circle
                            cx="14.5"
                            cy="14.5"
                            r="6.2"
                            fill="#89c4d7"
                            fillOpacity="0.4"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                        />
                        <path
                            d="M19.2 19.2l4.8 4.8"
                            stroke="#3e788e"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </>
                )
            case 9:
                // 跨文化交流（双环交融）
                return (
                    <>
                        <circle
                            cx="13"
                            cy="16"
                            r="5.5"
                            fill="#89c4d7"
                            fillOpacity="0.35"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                        />
                        <circle
                            cx="19"
                            cy="16"
                            r="5.5"
                            fill="#89c4d7"
                            fillOpacity="0.25"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                        />
                    </>
                )
            default:
                // Unit 10 文物修复与保护（守护盾）
                return (
                    <>
                        <path
                            d="M16 6.8l7 2.8v5.8c0 4.6-3 8.4-7 9.8-4-1.4-7-5.2-7-9.8V9.6l7-2.8Z"
                            fill="#89c4d7"
                            fillOpacity="0.4"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M13 15.8l2 2 4-4"
                            stroke="#3e788e"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </>
                )
        }
    }

    return (
        <div
            className={`${dim} bg-gradient-to-br from-[#f3f9fb] to-[#dceef4] border border-[#c4dfe8] flex items-center justify-center flex-shrink-0 shadow-sm`}
        >
            <svg
                viewBox="4 4 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'}
            >
                {renderGlyph()}
            </svg>
        </div>
    )
}
