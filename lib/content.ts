import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { marked, Renderer } from 'marked'

const contentDirectory = path.join(process.cwd(), 'content', 'chapters')

export interface ChapterFrontmatter {
    chapter: number
    title: string
    titleCN: string
    description?: string
    level?: string
    duration?: string
    lessons?: number
    color?: string
    icon?: string
}

export interface ChapterSection {
    id: string
    title: string
    level: number // h2 = 2, h3 = 3
    content: string
    startLine: number
    endLine: number
}

export type SectionCategory = 'objectives' | 'part' | 'answer' | 'teacher' | 'other'

export interface StructuredSection {
    id: string
    title: string
    category: SectionCategory
    fullMarkdown: string
    htmlContent?: string
    preview: string
    subsections: { id: string; title: string }[]
}

export interface VocabularyItem {
    word: string
    chinese: string
    example: string
    chapter: number
    chapterTitleCN: string
    level: string
    category?: string
}

export interface Chapter {
    slug: string
    frontmatter: ChapterFrontmatter
}

export interface ChapterWithContent extends Chapter {
    content: string
    sections: ChapterSection[]
    structuredSections: StructuredSection[]
    learningObjectives: string[]
    vocabulary: VocabularyItem[]
}

/**
 * Generate a URL-safe deterministic heading ID
 */
export function slugifyHeading(title: string): string {
    return title
        .toLowerCase()
        .replace(/<[^>]+>/g, '')
        .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
        .replace(/^-|-$/g, '') || 'section'
}

/**
 * Strip markdown formatting for clean plain-text previews
 */
function stripMarkdownForPreview(md: string): string {
    return md
        .replace(/^#{1,6}\s+.*$/gm, '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/\|[^\n]*\|/g, ' ')
        .replace(/[*_`>#~]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
}

function classifyH2Title(title: string): SectionCategory {
    const lower = title.toLowerCase().trim()
    if (lower.startsWith('learning objectives')) return 'objectives'
    if (/^part\s+\d+/i.test(lower) || lower.startsWith('part ')) return 'part'
    if (lower.includes('answer key')) return 'answer'
    if (lower.includes("teacher's notes") || lower.includes('teacher notes')) return 'teacher'
    return 'other'
}

/**
 * Parse markdown content into flat h2/h3 sections (skipping fenced code blocks)
 */
function parseMarkdownSections(content: string): ChapterSection[] {
    const lines = content.replace(/\r\n/g, '\n').split('\n')
    const sections: ChapterSection[] = []
    let currentSectionData: ChapterSection | null = null
    let contentBuffer: string[] = []
    let inCodeBlock = false
    const idCounts = new Map<string, number>()

    const nextUniqueId = (title: string) => {
        const base = slugifyHeading(title)
        const count = (idCounts.get(base) || 0) + 1
        idCounts.set(base, count)
        return count === 1 ? base : `${base}-${count}`
    }

    for (let index = 0; index < lines.length; index++) {
        const line = lines[index]
        if (line.trim().startsWith('```')) {
            inCodeBlock = !inCodeBlock
        }

        const h2Match = !inCodeBlock ? line.match(/^##\s+(.+)$/) : null
        const h3Match = !inCodeBlock ? line.match(/^###\s+(.+)$/) : null

        if (h2Match || h3Match) {
            if (currentSectionData !== null) {
                sections.push({
                    ...currentSectionData,
                    content: contentBuffer.join('\n').trim(),
                    endLine: index - 1,
                })
            }

            const title = (h2Match ? h2Match[1] : h3Match![1]).trim()
            const level = h2Match ? 2 : 3
            currentSectionData = {
                id: nextUniqueId(title),
                title,
                level,
                content: '',
                startLine: index,
                endLine: index,
            }
            contentBuffer = []
        } else if (currentSectionData !== null) {
            contentBuffer.push(line)
        }
    }

    if (currentSectionData !== null) {
        sections.push({
            ...currentSectionData,
            content: contentBuffer.join('\n').trim(),
            endLine: lines.length - 1,
        })
    }

    return sections
}

/**
 * Build hierarchical h2 sections where each h2 keeps its ENTIRE markdown
 * (including all nested h3 subsections) so nothing gets truncated.
 */
export function buildStructuredSections(content: string): StructuredSection[] {
    const lines = content.replace(/\r\n/g, '\n').split('\n')
    const result: StructuredSection[] = []
    let inCodeBlock = false
    const idCounts = new Map<string, number>()

    const nextUniqueId = (title: string) => {
        const base = slugifyHeading(title)
        const count = (idCounts.get(base) || 0) + 1
        idCounts.set(base, count)
        return count === 1 ? base : `${base}-${count}`
    }

    let current: {
        id: string
        title: string
        category: SectionCategory
        lines: string[]
        subsections: { id: string; title: string }[]
    } | null = null

    for (const line of lines) {
        if (line.trim().startsWith('```')) {
            inCodeBlock = !inCodeBlock
        }

        const h2Match = !inCodeBlock ? line.match(/^##\s+(.+)$/) : null
        const h3Match = !inCodeBlock ? line.match(/^###\s+(.+)$/) : null

        if (h2Match) {
            if (current) {
                const fullMarkdown = current.lines.join('\n').trim()
                result.push({
                    id: current.id,
                    title: current.title,
                    category: current.category,
                    fullMarkdown,
                    preview: stripMarkdownForPreview(fullMarkdown).slice(0, 140),
                    subsections: current.subsections,
                })
            }
            const title = h2Match[1].trim()
            current = {
                id: nextUniqueId(title),
                title,
                category: classifyH2Title(title),
                lines: [line],
                subsections: [],
            }
        } else if (current) {
            current.lines.push(line)
            if (h3Match) {
                const subTitle = h3Match[1].trim()
                current.subsections.push({
                    id: nextUniqueId(subTitle),
                    title: subTitle,
                })
            }
        }
    }

    if (current) {
        const fullMarkdown = current.lines.join('\n').trim()
        result.push({
            id: current.id,
            title: current.title,
            category: current.category,
            fullMarkdown,
            preview: stripMarkdownForPreview(fullMarkdown).slice(0, 140),
            subsections: current.subsections,
        })
    }

    return result
}

/**
 * Render markdown to HTML with deterministic heading IDs on h2 and h3
 */
export async function renderMarkdownWithIds(markdown: string): Promise<string> {
    const idCounts = new Map<string, number>()
    const nextUniqueId = (text: string) => {
        const base = slugifyHeading(text)
        const count = (idCounts.get(base) || 0) + 1
        idCounts.set(base, count)
        return count === 1 ? base : `${base}-${count}`
    }

    const renderer = new Renderer()
    renderer.heading = function ({ tokens, depth }) {
        const text = this.parser.parseInline(tokens)
        const plainText = text.replace(/<[^>]+>/g, '').trim()
        if (depth === 2 || depth === 3) {
            const id = nextUniqueId(plainText)
            return `<h${depth} id="${id}">${text}</h${depth}>\n`
        }
        return `<h${depth}>${text}</h${depth}>\n`
    }

    return await marked.parse(markdown, { renderer, gfm: true, breaks: false })
}

/**
 * Extract learning objectives bullet points from chapter content
 */
export function extractLearningObjectives(content: string): string[] {
    const normalized = content.replace(/\r\n/g, '\n')
    const match = normalized.match(/##\s+Learning Objectives[\s\S]*?(?=\n##\s+|\n---)/i)
    if (!match) return []
    const items: string[] = []
    for (const line of match[0].split('\n')) {
        const bullet = line.match(/^\s*[-*]\s+(.+)$/)
        if (bullet) {
            items.push(bullet[1].trim())
        }
    }
    return items
}

/**
 * Extract vocabulary rows from markdown tables (| English | Chinese | Example ... |)
 */
export function extractChapterVocabulary(
    content: string,
    chapterNumber = 0,
    chapterTitleCN = '',
    level = '初级'
): VocabularyItem[] {
    const lines = content.replace(/\r\n/g, '\n').split('\n')
    const items: VocabularyItem[] = []
    let inVocabTable = false
    let currentCategory = ''

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        const boldHeading = line.match(/^\*\*(.+?)\*\*$/)
        if (boldHeading) {
            currentCategory = boldHeading[1].replace(/[:：]$/, '').trim()
        }

        if (/^\|\s*English\s*\|\s*Chinese\s*\|/i.test(line)) {
            inVocabTable = true
            continue
        }

        if (inVocabTable) {
            if (!line.startsWith('|')) {
                inVocabTable = false
                continue
            }
            // Skip separator row | --- | --- | --- |
            if (/^\|\s*[-:]+/.test(line)) {
                continue
            }
            const cells = line
                .split('|')
                .slice(1, -1)
                .map(c => c.trim())
            if (cells.length >= 2 && cells[0] && cells[1]) {
                items.push({
                    word: cells[0].replace(/\*\*/g, ''),
                    chinese: cells[1],
                    example: cells[2] || '',
                    chapter: chapterNumber,
                    chapterTitleCN,
                    level,
                    category: currentCategory || undefined,
                })
            }
        }
    }

    return items
}

/**
 * Extract main parts (Part 1, Part 2, etc.) from sections
 */
export function getChapterParts(sections: ChapterSection[]): ChapterSection[] {
    return sections.filter(
        section =>
            section.level === 2 &&
            (section.title.toLowerCase().startsWith('part ') ||
                /^Part \d+/i.test(section.title))
    )
}

/**
 * Get all chapters from the content/chapters directory
 * Returns chapters sorted by chapter number in ascending order
 */
export function getAllChapters(): Chapter[] {
    if (!fs.existsSync(contentDirectory)) {
        console.warn(`Content directory not found: ${contentDirectory}`)
        return []
    }

    const fileNames = fs.readdirSync(contentDirectory)
    const mdFiles = fileNames.filter(fileName => fileName.endsWith('.md'))

    const chapters: Chapter[] = mdFiles.map(fileName => {
        const slug = fileName.replace(/\.md$/, '')
        const fullPath = path.join(contentDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, 'utf8')
        const { data } = matter(fileContents)

        return {
            slug,
            frontmatter: data as ChapterFrontmatter,
        }
    })

    return chapters.sort((a, b) => {
        const chapterA = a.frontmatter.chapter || 0
        const chapterB = b.frontmatter.chapter || 0
        return chapterA - chapterB
    })
}

/**
 * Get a specific chapter by its slug
 */
export function getChapterBySlug(slug: string): ChapterWithContent | null {
    try {
        const fullPath = path.join(contentDirectory, `${slug}.md`)
        if (!fs.existsSync(fullPath)) {
            console.warn(`Chapter file not found: ${fullPath}`)
            return null
        }

        const fileContents = fs.readFileSync(fullPath, 'utf8')
        const { data, content } = matter(fileContents)
        const fm = data as ChapterFrontmatter
        const sections = parseMarkdownSections(content)
        const structuredSections = buildStructuredSections(content)
        const learningObjectives = extractLearningObjectives(content)
        const vocabulary = extractChapterVocabulary(
            content,
            fm.chapter,
            fm.titleCN,
            fm.level || '初级'
        )

        return {
            slug,
            frontmatter: fm,
            content,
            sections,
            structuredSections,
            learningObjectives,
            vocabulary,
        }
    } catch (error) {
        console.error(`Error reading chapter ${slug}:`, error)
        return null
    }
}

/**
 * Extract all vocabulary items across all chapters
 */
export function getAllVocabulary(): VocabularyItem[] {
    const chapters = getAllChapters()
    const allVocab: VocabularyItem[] = []
    for (const ch of chapters) {
        const full = getChapterBySlug(ch.slug)
        if (full) {
            allVocab.push(...full.vocabulary)
        }
    }
    return allVocab
}

/**
 * Get all chapter slugs
 */
export function getAllChapterSlugs(): string[] {
    if (!fs.existsSync(contentDirectory)) {
        return []
    }
    return fs
        .readdirSync(contentDirectory)
        .filter(fileName => fileName.endsWith('.md'))
        .map(fileName => fileName.replace(/\.md$/, ''))
}

/**
 * Get the next and previous chapters for navigation
 */
export function getAdjacentChapters(currentChapter: number): {
    prev: Chapter | null
    next: Chapter | null
} {
    const allChapters = getAllChapters()
    const currentIndex = allChapters.findIndex(
        ch => ch.frontmatter.chapter === currentChapter
    )

    if (currentIndex === -1) {
        return { prev: null, next: null }
    }

    return {
        prev: currentIndex > 0 ? allChapters[currentIndex - 1] : null,
        next: currentIndex < allChapters.length - 1 ? allChapters[currentIndex + 1] : null,
    }
}

/**
 * Get chapters by level (初级, 中级, 高级)
 */
export function getChaptersByLevel(level: string): Chapter[] {
    return getAllChapters().filter(chapter => chapter.frontmatter.level === level)
}

/**
 * Search chapters by title or description
 */
export function searchChapters(query: string): Chapter[] {
    const lowerQuery = query.toLowerCase()
    return getAllChapters().filter(chapter => {
        const titleMatch = chapter.frontmatter.title?.toLowerCase().includes(lowerQuery)
        const titleCNMatch = chapter.frontmatter.titleCN?.toLowerCase().includes(lowerQuery)
        const descMatch = chapter.frontmatter.description?.toLowerCase().includes(lowerQuery)
        return titleMatch || titleCNMatch || descMatch
    })
}
