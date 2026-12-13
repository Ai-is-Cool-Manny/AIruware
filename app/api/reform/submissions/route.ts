import { NextRequest, NextResponse } from 'next/server'
import { getStudentProgress, upsertSubmission } from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
    try {
        const studentId = request.nextUrl.searchParams.get('studentId')?.trim()
        if (!studentId) {
            return NextResponse.json({ error: '请输入学号进行查询' }, { status: 400 })
        }

        const progress = await getStudentProgress(studentId)
        return NextResponse.json(progress)
    } catch (error) {
        console.error('Submissions GET error:', error)
        return NextResponse.json({ error: '查询学习记录失败' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const taskId = String(body.taskId || '').trim()
        const studentId = String(body.studentId || '').trim()
        const name = String(body.name || '').trim()
        const className = String(body.className || '').trim()
        const englishTeacher = String(body.englishTeacher || '').trim()
        const rawDraft = String(body.rawDraft || '').trim()
        const promptUsed = String(body.promptUsed || '').trim()
        const finalOutput = String(body.finalOutput || '').trim()
        const reflection = String(body.reflection || '').trim()

        if (!taskId || !studentId || !name || !className || !englishTeacher) {
            return NextResponse.json(
                { error: '请完整填写学号、姓名、班级、任课英语老师并选择工单' },
                { status: 400 }
            )
        }

        if (!rawDraft || !finalOutput) {
            return NextResponse.json(
                { error: '请至少填写“原始草稿”与“AI 协同英文终稿”后再提交' },
                { status: 400 }
            )
        }

        const result = await upsertSubmission({
            taskId,
            studentId,
            name,
            className,
            englishTeacher,
            rawDraft,
            promptUsed,
            finalOutput,
            reflection,
        })

        return NextResponse.json({
            ok: true,
            isUpdate: result.isUpdate,
            record: result.record,
        })
    } catch (error) {
        console.error('Submissions POST error:', error)
        return NextResponse.json(
            {
                error:
                    error instanceof Error ? error.message : '工单提交失败，请稍后重试',
            },
            { status: 500 }
        )
    }
}
