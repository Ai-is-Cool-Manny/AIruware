import { NextRequest, NextResponse } from 'next/server'
import { attachSessionCookie, hashPassword } from '@/lib/reform-auth'
import {
    findUserByStudentId,
    sanitizeUser,
    upsertUser,
} from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const studentId = String(body.studentId || '').trim()
        const name = String(body.name || '').trim()
        const className = String(body.className || '').trim()
        const englishTeacher = String(body.englishTeacher || '').trim()
        const teamName = String(body.teamName || '').trim()
        const password = String(body.password || '')

        if (!studentId || !name || !className || !englishTeacher) {
            return NextResponse.json(
                { error: '请完整填写学号、姓名、专业班级和任课英语老师' },
                { status: 400 }
            )
        }

        if (password.length < 6 || password.length > 64) {
            return NextResponse.json(
                { error: '登录密码长度需在 6 到 64 位之间' },
                { status: 400 }
            )
        }

        const existing = await findUserByStudentId(studentId)
        if (existing) {
            return NextResponse.json(
                { error: '该学号已开通个人空间，请直接返回「成员登录」。如忘记密码请联系老师重置。' },
                { status: 409 }
            )
        }

        const { salt, hash } = hashPassword(password)
        const { user } = await upsertUser({
            studentId,
            name,
            className,
            englishTeacher,
            teamName,
            passwordSalt: salt,
            passwordHash: hash,
        })

        const res = NextResponse.json({
            ok: true,
            user: sanitizeUser(user),
        })
        return attachSessionCookie(res, user.studentId, user.name)
    } catch (error) {
        console.error('Auth register POST error:', error)
        return NextResponse.json({ error: '注册开通失败，请稍后重试' }, { status: 500 })
    }
}
