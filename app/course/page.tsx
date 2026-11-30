import { getAllChapters } from '@/lib/content'
import Link from 'next/link'
import ContinueLearningBanner from '@/components/ContinueLearningBanner'

export default function CoursePage() {
    const chapters = getAllChapters()

    const getLevelBadgeClass = (level?: string) => {
        switch (level) {
            case '初级': return 'level-badge level-beginner'
            case '中级': return 'level-badge level-intermediate'
            case '高级': return 'level-badge level-advanced'
            default: return 'level-badge bg-gray-100 text-gray-600'
        }
    }

    // Group chapters by level
    const beginnerChapters = chapters.filter(ch => ch.frontmatter.level === '初级')
    const intermediateChapters = chapters.filter(ch => ch.frontmatter.level === '中级')
    const advancedChapters = chapters.filter(ch => ch.frontmatter.level === '高级')

    const stats = {
        total: chapters.length,
        totalLessons: chapters.reduce((sum, ch) => sum + (ch.frontmatter.lessons || 0), 0),
        beginner: beginnerChapters.length,
        advanced: advancedChapters.length,
    }

    return (
        <div className="min-h-screen bg-ruware-clay-100">
            {/* Header Section */}
            <section className="py-12 bg-white border-b border-ruware-clay-200">
                <div className="container-custom">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 bg-ruware-sky-100 text-ruware-sky-700 px-3 py-1.5 rounded-full text-sm font-medium mb-4">
                            <span>📚</span>
                            <span>课程目录</span>
                        </div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-ruware-kiln-800 mb-4">
                            汝瓷英语课程
                        </h1>
                        <p className="text-lg text-ruware-kiln-600">
                            系统学习汝瓷文化与英语表达，共 {stats.total} 个单元，涵盖从基础到高级的完整课程体系
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-ruware-sky-600">{stats.total}</div>
                            <div className="text-sm text-ruware-kiln-600">课程单元</div>
                        </div>
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-ruware-sky-600">{stats.totalLessons}</div>
                            <div className="text-sm text-ruware-kiln-600">总课时</div>
                        </div>
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-green-600">{stats.beginner}</div>
                            <div className="text-sm text-ruware-kiln-600">初级课程</div>
                        </div>
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-purple-600">{stats.advanced}</div>
                            <div className="text-sm text-ruware-kiln-600">高级课程</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Course List */}
            <section className="py-12">
                <div className="container-custom">
                    <ContinueLearningBanner />
                    {chapters.length === 0 ? (
                        <div className="card p-12 text-center">
                            <div className="text-5xl mb-4">📚</div>
                            <h3 className="text-xl font-bold text-ruware-kiln-800 mb-2">暂无课程内容</h3>
                            <p className="text-ruware-kiln-600 mb-6">
                                请在 <code className="bg-ruware-clay-200 px-2 py-1 rounded text-sm">content/chapters/</code> 目录下添加课程 Markdown 文件
                            </p>
                            <Link href="/" className="btn-primary inline-block">
                                返回首页
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {chapters.map((chapter) => (
                                <Link
                                    key={chapter.slug}
                                    href={`/course/${chapter.slug}`}
                                    className="card block group hover:shadow-soft-lg transition-all duration-300"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center gap-6 p-6 md:p-8">
                                        {/* Chapter Icon */}
                                        <div className="w-20 h-20 flex-shrink-0 bg-gradient-to-br from-ruware-sky-100 to-ruware-sky-200 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                                            <div className="text-center">
                                                <div className="text-3xl">{chapter.frontmatter.icon || '📖'}</div>
                                                <div className="text-xs text-ruware-sky-700 font-medium mt-1">
                                                    Unit {chapter.frontmatter.chapter}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Chapter Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <span className="text-sm font-medium text-ruware-sky-600">
                                                    第 {chapter.frontmatter.chapter} 单元
                                                </span>
                                                {chapter.frontmatter.level && (
                                                    <span className={getLevelBadgeClass(chapter.frontmatter.level)}>
                                                        {chapter.frontmatter.level}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-xl font-bold text-ruware-kiln-800 mb-1 group-hover:text-ruware-sky-600 transition-colors">
                                                {chapter.frontmatter.title}
                                            </h2>
                                            <h3 className="text-lg text-ruware-kiln-700 mb-3">
                                                {chapter.frontmatter.titleCN}
                                            </h3>

                                            {chapter.frontmatter.description && (
                                                <p className="text-ruware-kiln-600 text-sm mb-4 line-clamp-2">
                                                    {chapter.frontmatter.description}
                                                </p>
                                            )}

                                            {/* Meta Info */}
                                            <div className="flex flex-wrap gap-4 text-sm text-ruware-kiln-500">
                                                {chapter.frontmatter.duration && (
                                                    <div className="flex items-center gap-1.5">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        {chapter.frontmatter.duration}
                                                    </div>
                                                )}
                                                {chapter.frontmatter.lessons && (
                                                    <div className="flex items-center gap-1.5">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                                        </svg>
                                                        {chapter.frontmatter.lessons} 个部分
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Arrow */}
                                        <div className="flex items-center">
                                            <span className="text-ruware-sky-500 font-medium group-hover:translate-x-1 transition-transform inline-flex items-center text-sm">
                                                开始学习
                                                <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    {/* Learning Path Suggestion */}
                    {chapters.length > 0 && (
                        <div className="mt-12 card-warm p-8">
                            <h3 className="text-xl font-bold text-ruware-kiln-800 mb-6 flex items-center gap-2">
                                <svg className="w-6 h-6 text-ruware-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                </svg>
                                学习路径建议
                            </h3>
                            <div className="grid md:grid-cols-3 gap-6">
                                <div className="bg-white rounded-2xl p-6">
                                    <div className="text-3xl mb-3">🌱</div>
                                    <h4 className="font-bold text-ruware-kiln-800 mb-2">初学者</h4>
                                    <p className="text-sm text-ruware-kiln-600">
                                        建议从 Unit 1-2 开始，循序渐进掌握基础词汇和表达
                                    </p>
                                </div>
                                <div className="bg-white rounded-2xl p-6">
                                    <div className="text-3xl mb-3">🚀</div>
                                    <h4 className="font-bold text-ruware-kiln-800 mb-2">进阶学习</h4>
                                    <p className="text-sm text-ruware-kiln-600">
                                        Unit 3-6 深入学习工艺、设计和商业英语表达
                                    </p>
                                </div>
                                <div className="bg-white rounded-2xl p-6">
                                    <div className="text-3xl mb-3">⭐</div>
                                    <h4 className="font-bold text-ruware-kiln-800 mb-2">高级应用</h4>
                                    <p className="text-sm text-ruware-kiln-600">
                                        Unit 7-10 掌握鉴赏、文化交流和专业修复术语
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
