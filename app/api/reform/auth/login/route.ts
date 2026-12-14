import { NextRequest, NextResponse } from 'next/server'
import { attachSessionCookie, verifyPassword } from '@/lib/reform-auth'
import {
    findSurveyByStudent,
    findUserByStudentId,
    sanitizeUser,
} from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const studentId = String(body.studentId || '').trim()
        const password = String(body.password || '')

        if (!studentId || !password) {
            return NextResponse.json(
                { error: '请输入学号和登录密码' },
                { status: 400 }
            )
        }

        const user = await findUserByStudentId(studentId)
        if (!user) {
            const survey = await findSurveyByStudent(studentId, 'pre')
            if (survey) {
                return NextResponse.json(
                    {
                        error: '您已填写前测问卷，但尚未设置空间登录密码，请点击下方「首次激活」设置密码即可登录。',
                        needsActivation: true,
                        profile: {
                            studentId: survey.studentId,
                            name: survey.name,
                            className: survey.className,
                            englishTeacher: survey.englishTeacher,
                        },
                    },
                    { status: 404 }
                )
            }
            return NextResponse.json(
                {
                    error: '该学号尚未开通个人空间，请切换到「首次激活 / 注册」设置密码，或先去填写学情前测问卷。',
                    needsActivation: true,
                },
                { status: 404 }
            )
        }

        const ok = verifyPassword(password, user.passwordSalt, user.passwordHash)
        if (!ok) {
            return NextResponse.json(
                { error: '学号或密码不正确；若忘记密码，可联系刘可可老师在后台一键重置。' },
                { status: 401 }
            )
        }

        const res = NextResponse.json({
            ok: true,
            user: sanitizeUser(user),
        })
        return attachSessionCookie(res, user.studentId, user.name)
    } catch (error) {
        console.error('Auth login POST error:', error)
        return NextResponse.json({ error: '登录失败，请稍后重试' }, { status: 500 })
    }
}
