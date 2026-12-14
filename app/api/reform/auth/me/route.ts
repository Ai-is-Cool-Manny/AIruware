import { NextResponse } from 'next/server'
import { clearSessionCookie, getCurrentSession } from '@/lib/reform-auth'
import { findUserByStudentId, sanitizeUser } from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const session = await getCurrentSession()
        if (!session) {
            return NextResponse.json({ user: null })
        }

        const user = await findUserByStudentId(session.studentId)
        if (!user) {
            const res = NextResponse.json({ user: null })
            return clearSessionCookie(res)
        }

        return NextResponse.json({ user: sanitizeUser(user) })
    } catch (error) {
        console.error('Auth me GET error:', error)
        return NextResponse.json({ user: null })
    }
}
