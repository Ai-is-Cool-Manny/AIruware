/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                border: "hsl(var(--border))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                // 汝瓷「雨过天青」主题色系
                ruware: {
                    // 天青色 - 主色调
                    sky: {
                        50: '#f0f7f7',
                        100: '#d4e6e7',
                        200: '#b8d5d6',
                        300: '#9cc4c5',
                        400: '#7eb6b8',
                        500: '#5fa8aa', // 核心主色
                        600: '#4a9699',
                        700: '#3d7d7f',
                        800: '#316466',
                        900: '#254b4c',
                    },
                    // 瓷土暖色 - 辅助色
                    clay: {
                        50: '#fdfcfa',
                        100: '#f7f5f2',
                        200: '#f0ebe4',
                        300: '#e8ded1',
                        400: '#d9cab5',
                        500: '#c9b699',
                        600: '#b5a080',
                        700: '#9a8568',
                        800: '#7d6b54',
                        900: '#635545',
                    },
                    // 窑变灰 - 文字色
                    kiln: {
                        50: '#f8f9fa',
                        100: '#e9ecef',
                        200: '#dee2e6',
                        300: '#ced4da',
                        400: '#adb5bd',
                        500: '#6c757d',
                        600: '#4a5568',
                        700: '#374151',
                        800: '#1f2937',
                        900: '#111827',
                    },
                    // 芝麻钉金 - 点缀色
                    gold: {
                        400: '#d4b06a',
                        500: '#c9a962',
                        600: '#b8965a',
                    },
                },
                // 保持向后兼容
                primary: {
                    50: '#f0f7f7',
                    100: '#d4e6e7',
                    200: '#b8d5d6',
                    300: '#9cc4c5',
                    400: '#7eb6b8',
                    500: '#5fa8aa',
                    600: '#4a9699',
                    700: '#3d7d7f',
                    800: '#316466',
                    900: '#254b4c',
                },
                secondary: {
                    50: '#fdfcfa',
                    100: '#f7f5f2',
                    200: '#f0ebe4',
                    300: '#e8ded1',
                    400: '#d9cab5',
                    500: '#c9b699',
                    600: '#b5a080',
                    700: '#9a8568',
                    800: '#7d6b54',
                    900: '#635545',
                },
            },
            fontFamily: {
                sans: ['"MiSans VF"', '"MiSans"', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
                serif: ['"MiSans VF"', '"MiSans"', 'Noto Serif SC', 'Georgia', 'serif'],
                display: ['"MiSans VF"', '"MiSans"', 'PingFang SC', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
                'soft-lg': '0 10px 40px -10px rgba(0, 0, 0, 0.1), 0 20px 25px -5px rgba(0, 0, 0, 0.05)',
            },
            borderRadius: {
                '2xl': '1rem',
                '3xl': '1.5rem',
                '4xl': '2rem',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.5s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
            },
        },
    },
    plugins: [],
}
