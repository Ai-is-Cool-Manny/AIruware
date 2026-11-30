import { getChapterBySlug, getAdjacentChapters } from '@/lib/content'
import { marked } from 'marked'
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

        const htmlContent = await marked.parse(chapter.content)
        const adjacent = getAdjacentChapters(chapter.frontmatter.chapter)

        return NextResponse.json({
            ...chapter,
            htmlContent,
            adjacent
        })
    } catch (error) {
        console.error('Error fetching chapter:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
