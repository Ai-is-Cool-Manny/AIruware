import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { getCurrentSession } from '@/lib/reform-auth'

export const dynamic = 'force-dynamic'

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])
const DOC_EXTS = new Set(['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.zip'])
const MAX_IMAGE_BYTES = 4 * 1024 * 1024 // 4 MB
const MAX_DOC_BYTES = 12 * 1024 * 1024 // 12 MB

function sanitizeStorageStem(name: string): string {
    const ext = path.extname(name).toLowerCase()
    const base = path
        .basename(name, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .replace(/_+/g, '_')
        .slice(0, 40)
    return `${base || 'file'}${ext}`
}

export async function POST(request: NextRequest) {
    try {
        const session = await getCurrentSession()
        if (!session) {
            return NextResponse.json(
                { error: '请先登录个人空间后再上传照片或附件' },
                { status: 401 }
            )
        }

        const formData = await request.formData()
        const file = formData.get('file')
        if (!(file instanceof File)) {
            return NextResponse.json({ error: '请选择要上传的文件' }, { status: 400 })
        }

        const originalName = file.name || 'upload.bin'
        const ext = path.extname(originalName).toLowerCase()
        const isImage = IMAGE_EXTS.has(ext) || file.type.startsWith('image/')
        const isDoc = DOC_EXTS.has(ext)

        if (!isImage && !isDoc) {
            return NextResponse.json(
                {
                    error: '仅支持上传 JPG/PNG/WebP 图片，或 PDF / Word (.doc/.docx) / PPT (.ppt/.pptx) / ZIP 压缩包',
                },
                { status: 400 }
            )
        }

        const kind: 'image' | 'attachment' = isImage ? 'image' : 'attachment'
        const maxBytes = kind === 'image' ? MAX_IMAGE_BYTES : MAX_DOC_BYTES
        if (file.size > maxBytes) {
            return NextResponse.json(
                {
                    error:
                        kind === 'image'
                            ? '单张图片不能超过 4MB，系统会自动压缩后再试'
                            : '单个报告附件不能超过 12MB，建议导出为 PDF 后上传',
                },
                { status: 400 }
            )
        }

        const safeStudent = session.studentId.replace(/[^a-zA-Z0-9_-]/g, '') || 'member'
        const safeFile = sanitizeStorageStem(originalName)
        const stamp = Date.now()

        if (process.env.BLOB_READ_WRITE_TOKEN) {
            const blobKey = `reform/${safeStudent}/${stamp}-${safeFile}`
            const blob = await put(blobKey, file, {
                access: 'public',
                addRandomSuffix: true,
            })
            return NextResponse.json({
                ok: true,
                kind,
                url: blob.url,
                filename: originalName,
                size: file.size,
                storage: 'vercel-blob',
            })
        }

        // Local dev fallback when BLOB_READ_WRITE_TOKEN is not in .env.local
        const relDir = path.join('uploads', 'reform', safeStudent)
        const absDir = path.join(process.cwd(), 'public', relDir)
        fs.mkdirSync(absDir, { recursive: true })
        const storedName = `${stamp}-${safeFile}`
        const absPath = path.join(absDir, storedName)
        const buffer = Buffer.from(await file.arrayBuffer())
        fs.writeFileSync(absPath, buffer)

        const publicUrl = `/uploads/reform/${safeStudent}/${storedName}`
        return NextResponse.json({
            ok: true,
            kind,
            url: publicUrl,
            filename: originalName,
            size: file.size,
            storage: 'local',
        })
    } catch (error) {
        console.error('Reform upload POST error:', error)
        return NextResponse.json(
            { error: '文件上传失败，请稍后重试' },
            { status: 500 }
        )
    }
}
