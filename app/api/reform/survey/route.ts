import { NextRequest, NextResponse } from 'next/server'
import { attachSessionCookie, getCurrentSession, hashPassword } from '@/lib/reform-auth'
import { ALL_QUESTION_IDS } from '@/lib/reform-config'
import {
    findSurveyByStudent,
    findUserByStudentId,
    sanitizeUser,
    SurveyPhase,
    updateUserFields,
    upsertSurvey,
    upsertUser,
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

        const [record, existingUser] = await Promise.all([
            findSurveyByStudent(studentId, phase),
            findUserByStudentId(studentId),
        ])
        return NextResponse.json({
            found: Boolean(record),
            record,
            hasAccount: Boolean(existingUser),
        })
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
        const teamName = String(body.teamName || '').trim()
        const password = String(body.password || '')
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

        if (password && (password.length < 6 || password.length > 64)) {
            return NextResponse.json(
                { error: '设置的个人空间密码长度需在 6 到 64 位之间' },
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

        const existingUser = await findUserByStudentId(studentId)
        let accountCreated = false
        let accountAlreadyExists = Boolean(existingUser)
        let publicUser = existingUser ? sanitizeUser(existingUser) : null

        if (password && !existingUser) {
            const { salt, hash } = hashPassword(password)
            const created = await upsertUser({
                studentId,
                name,
                className,
                englishTeacher,
                teamName,
                passwordSalt: salt,
                passwordHash: hash,
            })
            accountCreated = true
            accountAlreadyExists = false
            publicUser = sanitizeUser(created.user)
        } else if (existingUser) {
            const currentSession = await getCurrentSession()
            if (currentSession && currentSession.studentId === studentId) {
                const synced = await updateUserFields({
                    studentId,
                    name,
                    className,
                    englishTeacher,
                    teamName: teamName || existingUser.teamName,
                }).catch(() => null)
                if (synced) publicUser = sanitizeUser(synced)
            }
        }

        const res = NextResponse.json({
            ok: true,
            isUpdate: result.isUpdate,
            record: result.record,
            accountCreated,
            accountAlreadyExists,
            user: publicUser,
        })

        if (accountCreated && publicUser) {
            attachSessionCookie(res, publicUser.studentId, publicUser.name)
        }

        return res
    } catch (error) {
        console.error('Survey POST error:', error)
        return NextResponse.json({ error: '问卷提交失败，请稍后重试' }, { status: 500 })
    }
}
