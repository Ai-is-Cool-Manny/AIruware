import { NextRequest, NextResponse } from 'next/server'
import {
    attachSessionCookie,
    getCurrentSession,
    hashPassword,
    verifyPassword,
} from '@/lib/reform-auth'
import {
    findUserByStudentId,
    sanitizeUser,
    updateUserFields,
} from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function PATCH(request: NextRequest) {
    try {
        const session = await getCurrentSession()
        if (!session) {
            return NextResponse.json({ error: '请先登录后再操作' }, { status: 401 })
        }

        const user = await findUserByStudentId(session.studentId)
        if (!user) {
            return NextResponse.json({ error: '未找到账号信息，请重新登录' }, { status: 401 })
        }

        const body = await request.json()
        const patch: {
            studentId: string
            name?: string
            className?: string
            englishTeacher?: string
            teamName?: string
            passwordSalt?: string
            passwordHash?: string
        } = { studentId: user.studentId }

        if (typeof body.name === 'string' && body.name.trim()) {
            patch.name = body.name.trim()
        }
        if (typeof body.className === 'string' && body.className.trim()) {
            patch.className = body.className.trim()
        }
        if (typeof body.englishTeacher === 'string' && body.englishTeacher.trim()) {
            patch.englishTeacher = body.englishTeacher.trim()
        }
        if (typeof body.teamName === 'string') {
            patch.teamName = body.teamName.trim()
        }

        if (body.newPassword) {
            const currentPassword = String(body.currentPassword || '')
            const newPassword = String(body.newPassword || '')
            if (!verifyPassword(currentPassword, user.passwordSalt, user.passwordHash)) {
                return NextResponse.json({ error: '当前密码不正确' }, { status: 400 })
            }
            if (newPassword.length < 6 || newPassword.length > 64) {
                return NextResponse.json(
                    { error: '新密码长度需在 6 到 64 位之间' },
                    { status: 400 }
                )
            }
            const { salt, hash } = hashPassword(newPassword)
            patch.passwordSalt = salt
            patch.passwordHash = hash
        }

        const updated = await updateUserFields(patch)
        if (!updated) {
            return NextResponse.json({ error: '更新资料失败' }, { status: 500 })
        }

        const res = NextResponse.json({
            ok: true,
            user: sanitizeUser(updated),
        })
        return attachSessionCookie(res, updated.studentId, updated.name)
    } catch (error) {
        console.error('Auth profile PATCH error:', error)
        return NextResponse.json({ error: '更新资料失败，请稍后重试' }, { status: 500 })
    }
}
