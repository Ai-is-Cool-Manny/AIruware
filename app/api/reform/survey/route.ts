import { NextRequest, NextResponse } from 'next/server'
import { ALL_QUESTION_IDS } from '@/lib/reform-config'
import {
    findSurveyByStudent,
    SurveyPhase,
    upsertSurvey,
} from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
    try {
        const studentId = request.nextUrl.searchParams.get('studentId')?.trim()
        const phase = (request.nextUrl.searchParams.get('phase') === 'post'
            ? 'post'
            : 'pre') as SurveyPhase

        if (!studentId) {
            return NextResponse.json({ error: '请提供学号' }, { status: 400 })
        }

        const record = await findSurveyByStudent(studentId, phase)
        return NextResponse.json({ found: Boolean(record), record })
    } catch (error) {
        console.error('Survey GET error:', error)
        return NextResponse.json({ error: '查询问卷记录失败' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const studentId = String(body.studentId || '').trim()
        const name = String(body.name || '').trim()
        const className = String(body.className || '').trim()
        const englishTeacher = String(body.englishTeacher || '').trim()
        const phase: SurveyPhase = body.phase === 'post' ? 'post' : 'pre'
        const answers = body.answers && typeof body.answers === 'object' ? body.answers : {}
        const openExpectation = String(body.openExpectation || '').trim()
        const openCareerThought = String(body.openCareerThought || '').trim()

        if (!studentId || !name || !className || !englishTeacher) {
            return NextResponse.json(
                { error: '请完整填写学号、姓名、班级和任课英语老师' },
                { status: 400 }
            )
        }

        const missing = ALL_QUESTION_IDS.filter(qid => {
            const v = Number(answers[qid])
            return !Number.isFinite(v) || v < 1 || v > 5
        })
        if (missing.length > 0) {
            return NextResponse.json(
                { error: `还有 ${missing.length} 道量表题未作答，请全部选择后再提交` },
                { status: 400 }
            )
        }

        const result = await upsertSurvey({
            phase,
            studentId,
            name,
            className,
            englishTeacher,
            answers,
            openExpectation,
            openCareerThought,
        })

        return NextResponse.json({
            ok: true,
            isUpdate: result.isUpdate,
            record: result.record,
        })
    } catch (error) {
        console.error('Survey POST error:', error)
        return NextResponse.json({ error: '问卷提交失败，请稍后重试' }, { status: 500 })
    }
}
