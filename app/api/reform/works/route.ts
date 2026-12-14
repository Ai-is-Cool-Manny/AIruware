import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/reform-auth'
import type { ShowcaseCategory } from '@/lib/reform-config'
import {
    createWork,
    deleteWorkByOwner,
    findUserByStudentId,
    findWorkById,
    getStudentProgress,
    listWorks,
    sanitizeUser,
    updateUserFields,
    updateWorkByOwner,
    type WorkAttachmentItem,
    type WorkImageItem,
} from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

const VALID_CATEGORIES = new Set<ShowcaseCategory>([
    'video',
    'research',
    'ai-work',
    'competition',
])

function cleanImages(raw: unknown): WorkImageItem[] {
    if (!Array.isArray(raw)) return []
    return raw
        .filter(item => item && typeof item === 'object' && typeof (item as WorkImageItem).url === 'string')
        .map(item => {
            const it = item as WorkImageItem
            return {
                url: it.url.trim(),
                caption: String(it.caption || '').trim().slice(0, 80),
                filename: String(it.filename || '').trim().slice(0, 120),
            }
        })
        .filter(it => it.url.startsWith('http://') || it.url.startsWith('https://') || it.url.startsWith('/uploads/'))
        .slice(0, 6)
}

function cleanAttachments(raw: unknown): WorkAttachmentItem[] {
    if (!Array.isArray(raw)) return []
    return raw
        .filter(
            item =>
                item &&
                typeof item === 'object' &&
                typeof (item as WorkAttachmentItem).url === 'string'
        )
        .map(item => {
            const it = item as WorkAttachmentItem
            return {
                url: it.url.trim(),
                filename: String(it.filename || '附件').trim().slice(0, 140),
                size: Math.max(0, Number(it.size) || 0),
            }
        })
        .filter(it => it.url.startsWith('http://') || it.url.startsWith('https://') || it.url.startsWith('/uploads/'))
        .slice(0, 4)
}

function cleanFindings(raw: unknown): string[] {
    if (Array.isArray(raw)) {
        return raw.map(v => String(v || '').trim()).filter(Boolean).slice(0, 6)
    }
    if (typeof raw === 'string') {
        return raw
            .split(/\r?\n/)
            .map(s => s.replace(/^[\s•·\-*\d.、]+/, '').trim())
            .filter(Boolean)
            .slice(0, 6)
    }
    return []
}

export async function GET(request: NextRequest) {
    try {
        const scope = request.nextUrl.searchParams.get('scope') || 'public'

        if (scope === 'mine') {
            const session = await getCurrentSession()
            if (!session) {
                return NextResponse.json({ error: '请先登录个人空间' }, { status: 401 })
            }
            const [user, progress] = await Promise.all([
                findUserByStudentId(session.studentId),
                getStudentProgress(session.studentId),
            ])
            if (!user) {
                return NextResponse.json({ error: '账号不存在，请重新登录' }, { status: 401 })
            }
            return NextResponse.json({
                user: sanitizeUser(user),
                progress,
            })
        }

        const rawCat = request.nextUrl.searchParams.get('category') as ShowcaseCategory | null
        const category = rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : undefined
        const items = await listWorks({ publishedOnly: true, category })
        return NextResponse.json({ items })
    } catch (error) {
        console.error('Reform works GET error:', error)
        return NextResponse.json({ error: '加载作品列表失败' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getCurrentSession()
        if (!session) {
            return NextResponse.json({ error: '请先登录个人空间后再提交作品' }, { status: 401 })
        }

        const user = await findUserByStudentId(session.studentId)
        if (!user) {
            return NextResponse.json({ error: '账号异常，请重新登录' }, { status: 401 })
        }

        const body = await request.json()
        const category = String(body.category || '') as ShowcaseCategory
        if (!VALID_CATEGORIES.has(category)) {
            return NextResponse.json({ error: '请选择有效的作品分类' }, { status: 400 })
        }

        const title = String(body.title || '').trim()
        if (!title) {
            return NextResponse.json({ error: '请填写作品标题' }, { status: 400 })
        }

        const isGroup = Boolean(body.isGroup)
        const teamName = String(body.teamName || '').trim()
        const members = String(body.members || '').trim()
        if (isGroup && !teamName) {
            return NextResponse.json(
                { error: '选择“代表小组提交”时，请填写小组名称' },
                { status: 400 }
            )
        }

        const summary = String(body.summary || '').trim()
        const reflection = String(body.reflection || '').trim()
        const videoUrl = String(body.videoUrl || '').trim()
        const socialPlatform = String(body.socialPlatform || '').trim()
        const location = String(body.location || '').trim()
        const findings = cleanFindings(body.findings)
        const promptSnippet = String(body.promptSnippet || '').trim()
        const englishHighlight = String(body.englishHighlight || '').trim()
        const competitionName = String(body.competitionName || '').trim()
        const images = cleanImages(body.images)
        const attachments = cleanAttachments(body.attachments)

        if (
            !summary &&
            !reflection &&
            !videoUrl &&
            !englishHighlight &&
            images.length === 0 &&
            attachments.length === 0
        ) {
            return NextResponse.json(
                { error: '请至少填写作品简介、视频链接、英文亮点，或上传现场照片/报告附件' },
                { status: 400 }
            )
        }

        const item = await createWork({
            studentId: user.studentId,
            authorName: user.name,
            className: user.className,
            englishTeacher: user.englishTeacher,
            isGroup,
            teamName,
            members,
            category,
            title,
            summary,
            reflection,
            videoUrl,
            socialPlatform,
            location,
            findings,
            promptSnippet,
            englishHighlight,
            competitionName,
            images,
            attachments,
        })

        // Keep user's default teamName synced when they submit a group work
        if (isGroup && teamName && user.teamName !== teamName) {
            await updateUserFields({ studentId: user.studentId, teamName }).catch(() => {})
        }

        return NextResponse.json({ ok: true, item })
    } catch (error) {
        console.error('Reform works POST error:', error)
        return NextResponse.json({ error: '提交作品失败，请稍后重试' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const session = await getCurrentSession()
        if (!session) {
            return NextResponse.json({ error: '请先登录个人空间' }, { status: 401 })
        }

        const body = await request.json()
        const id = String(body.id || '').trim()
        if (!id) {
            return NextResponse.json({ error: '缺少作品 ID' }, { status: 400 })
        }

        const existing = await findWorkById(id)
        if (!existing || existing.studentId !== session.studentId) {
            return NextResponse.json({ error: '无权修改该作品' }, { status: 403 })
        }

        if (existing.published) {
            return NextResponse.json(
                { error: '该作品已登上「精彩成果」展厅，如需修改请联系刘可可老师处理' },
                { status: 400 }
            )
        }

        const category = (body.category || existing.category) as ShowcaseCategory
        if (!VALID_CATEGORIES.has(category)) {
            return NextResponse.json({ error: '请选择有效的作品分类' }, { status: 400 })
        }

        const title = String(body.title ?? existing.title).trim()
        if (!title) {
            return NextResponse.json({ error: '作品标题不能为空' }, { status: 400 })
        }

        const isGroup = body.isGroup !== undefined ? Boolean(body.isGroup) : existing.isGroup
        const teamName =
            body.teamName !== undefined ? String(body.teamName).trim() : existing.teamName
        if (isGroup && !teamName) {
            return NextResponse.json(
                { error: '选择“代表小组提交”时，请填写小组名称' },
                { status: 400 }
            )
        }

        const updated = await updateWorkByOwner(id, session.studentId, {
            isGroup,
            teamName,
            members: body.members !== undefined ? String(body.members).trim() : existing.members,
            category,
            title,
            summary: body.summary !== undefined ? String(body.summary).trim() : existing.summary,
            reflection:
                body.reflection !== undefined ? String(body.reflection).trim() : existing.reflection,
            videoUrl: body.videoUrl !== undefined ? String(body.videoUrl).trim() : existing.videoUrl,
            socialPlatform:
                body.socialPlatform !== undefined
                    ? String(body.socialPlatform).trim()
                    : existing.socialPlatform,
            location: body.location !== undefined ? String(body.location).trim() : existing.location,
            findings: body.findings !== undefined ? cleanFindings(body.findings) : existing.findings,
            promptSnippet:
                body.promptSnippet !== undefined
                    ? String(body.promptSnippet).trim()
                    : existing.promptSnippet,
            englishHighlight:
                body.englishHighlight !== undefined
                    ? String(body.englishHighlight).trim()
                    : existing.englishHighlight,
            competitionName:
                body.competitionName !== undefined
                    ? String(body.competitionName).trim()
                    : existing.competitionName,
            images: body.images !== undefined ? cleanImages(body.images) : existing.images,
            attachments:
                body.attachments !== undefined
                    ? cleanAttachments(body.attachments)
                    : existing.attachments,
        })

        if (!updated) {
            return NextResponse.json({ error: '更新作品失败' }, { status: 500 })
        }

        return NextResponse.json({ ok: true, item: updated })
    } catch (error) {
        console.error('Reform works PATCH error:', error)
        return NextResponse.json({ error: '修改作品失败，请稍后重试' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getCurrentSession()
        if (!session) {
            return NextResponse.json({ error: '请先登录个人空间' }, { status: 401 })
        }

        const id = request.nextUrl.searchParams.get('id')?.trim() || ''
        if (!id) {
            return NextResponse.json({ error: '缺少作品 ID' }, { status: 400 })
        }

        const existing = await findWorkById(id)
        if (!existing || existing.studentId !== session.studentId) {
            return NextResponse.json({ error: '无权删除该作品' }, { status: 403 })
        }

        if (existing.published) {
            return NextResponse.json(
                { error: '已登上「精彩成果」展厅的作品不可自行删除，请联系老师处理' },
                { status: 400 }
            )
        }

        const deleted = await deleteWorkByOwner(id, session.studentId)
        if (!deleted) {
            return NextResponse.json({ error: '删除作品失败' }, { status: 500 })
        }

        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error('Reform works DELETE error:', error)
        return NextResponse.json({ error: '删除作品失败，请稍后重试' }, { status: 500 })
    }
}
