import {
    getChapterBySlug,
    getAdjacentChapters,
    renderMarkdownWithIds,
} from '@/lib/content'
import { NextResponse } from 'next/server'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params
        const chapter = getChapterBySlug(slug)

        if (!chapter) {
            return NextResponse.json({ error: 'Chapter not found' }, { status: 404 })
        }

        const htmlContent = await renderMarkdownWithIds(chapter.content)
        const structuredSections = await Promise.all(
            chapter.structuredSections.map(async sec => ({
                ...sec,
                htmlContent: await renderMarkdownWithIds(sec.fullMarkdown),
            }))
        )
        const adjacent = getAdjacentChapters(chapter.frontmatter.chapter)

        return NextResponse.json({
            ...chapter,
            htmlContent,
            structuredSections,
            adjacent,
        })
    } catch (error) {
        console.error('Error fetching chapter:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
