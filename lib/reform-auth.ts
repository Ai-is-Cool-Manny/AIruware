import crypto from 'crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const SESSION_COOKIE_NAME = 'ruware_reform_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days

export interface SessionPayload {
    studentId: string
    name: string
    exp: number
}

function getSessionSecret(): string {
    return (
        process.env.REFORM_SESSION_SECRET ||
        process.env.REFORM_DB_SECRET ||
        process.env.REFORM_ADMIN_PASSWORD ||
        'ruware-local-dev-session-secret-change-me'
    )
}

export function hashPassword(password: string): { salt: string; hash: string } {
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = crypto.scryptSync(password, salt, 32).toString('hex')
    return { salt, hash }
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
    if (!password || !salt || !expectedHash) return false
    try {
        const derived = crypto.scryptSync(password, salt, 32)
        const expectedBuf = Buffer.from(expectedHash, 'hex')
        if (derived.length !== expectedBuf.length) return false
        return crypto.timingSafeEqual(derived, expectedBuf)
    } catch {
        return false
    }
}

function signPayload(encoded: string): string {
    return crypto
        .createHmac('sha256', getSessionSecret())
        .update(encoded)
        .digest('base64url')
}

export function createSessionToken(studentId: string, name: string): string {
    const payload: SessionPayload = {
        studentId,
        name,
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }
    const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url')
    const sig = signPayload(encoded)
    return `${encoded}.${sig}`
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
    if (!token) return null
    const parts = token.split('.')
    if (parts.length !== 2) return null
    const [encoded, sig] = parts
    const expectedSig = signPayload(encoded)
    const sigBuf = Buffer.from(sig)
    const expBuf = Buffer.from(expectedSig)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null
    }
    try {
        const parsed = JSON.parse(
            Buffer.from(encoded, 'base64url').toString('utf-8')
        ) as SessionPayload
        if (!parsed.studentId || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
            return null
        }
        return parsed
    } catch {
        return null
    }
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies()
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value
    return verifySessionToken(raw)
}

function shouldUseSecureCookie(): boolean {
    return process.env.VERCEL === '1' || process.env.FORCE_SECURE_COOKIE === '1'
}

export function attachSessionCookie(
    response: NextResponse,
    studentId: string,
    name: string
): NextResponse {
    const token = createSessionToken(studentId, name)
    response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: token,
        httpOnly: true,
        sameSite: 'lax',
        secure: shouldUseSecureCookie(),
        path: '/',
        maxAge: SESSION_TTL_SECONDS,
    })
    return response
}

export function clearSessionCookie(response: NextResponse): NextResponse {
    response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: '',
        httpOnly: true,
        sameSite: 'lax',
        secure: shouldUseSecureCookie(),
        path: '/',
        maxAge: 0,
    })
    return response
}
