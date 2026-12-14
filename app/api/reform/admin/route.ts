import { NextRequest, NextResponse } from 'next/server'
import { hashPassword } from '@/lib/reform-auth'
import {
    buildScoresCsv,
    buildSurveysCsv,
    buildWorksCsv,
    findSurveyByStudent,
    findUserByStudentId,
    getAdminPassword,
    getOverviewStats,
    getTeacherSummaryRows,
    gradeWork,
    listSurveys,
    listUsers,
    listWorks,
    sanitizeUser,
    updateUserFields,
    upsertUser,
} from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

function isAuthorized(request: NextRequest): boolean {
    const expected = getAdminPassword()
    const headerPass = request.headers.get('x-reform-admin-pass') || ''
    const queryPass = request.nextUrl.searchParams.get('pass') || ''
    return headerPass === expected || queryPass === expected
}

export async function GET(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ error: '管理员口令不正确' }, { status: 401 })
    }

    try {
        const exportType = request.nextUrl.searchParams.get('export')
        const teacherFilter = request.nextUrl.searchParams.get('teacher') || undefined
        const categoryFilter = request.nextUrl.searchParams.get('category') || undefined

        if (exportType === 'surveys') {
            const csv = await buildSurveysCsv()
            return new NextResponse(csv, {
                status: 200,
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Content-Disposition':
                        'attachment; filename="ruware-reform-pretest-surveys.csv"',
                },
            })
        }

        if (exportType === 'works') {
            const csv = await buildWorksCsv(categoryFilter)
            return new NextResponse(csv, {
                status: 200,
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Content-Disposition':
                        'attachment; filename="ruware-reform-student-works.csv"',
                },
            })
        }

        if (exportType === 'scores') {
            const csv = await buildScoresCsv(teacherFilter)
            return new NextResponse(csv, {
                status: 200,
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Content-Disposition':
                        'attachment; filename="ruware-reform-scores-summary.csv"',
                },
            })
        }

        const [overview, surveys, works, users, summaryRows] = await Promise.all([
            getOverviewStats(),
            listSurveys('pre'),
            listWorks(),
            listUsers(),
            getTeacherSummaryRows(),
        ])

        const teacherCounts: Record<string, number> = {}
        const classCounts: Record<string, number> = {}
        for (const s of surveys) {
            teacherCounts[s.englishTeacher] = (teacherCounts[s.englishTeacher] || 0) + 1
            classCounts[s.className] = (classCounts[s.className] || 0) + 1
        }

        return NextResponse.json({
            overview,
            surveys,
            works,
            users,
            summaryRows,
            teacherCounts,
            classCounts,
        })
    } catch (error) {
        console.error('Admin GET error:', error)
        return NextResponse.json({ error: '加载后台数据失败' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ error: '管理员口令不正确' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const id = String(body.id || '').trim()
        if (!id) {
            return NextResponse.json({ error: '缺少作品记录 ID' }, { status: 400 })
        }

        const updated = await gradeWork({
            id,
            score: body.score,
            teacherFeedback: body.teacherFeedback,
            published: body.published,
        })

        if (!updated) {
            return NextResponse.json({ error: '未找到该作品记录' }, { status: 404 })
        }

        return NextResponse.json({ ok: true, record: updated })
    } catch (error) {
        console.error('Admin PATCH error:', error)
        return NextResponse.json({ error: '批改保存失败' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ error: '管理员口令不正确' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const action = String(body.action || '')

        if (action === 'reset_password') {
            const studentId = String(body.studentId || '').trim()
            const newPassword = String(body.newPassword || '123456').trim()
            if (!studentId) {
                return NextResponse.json({ error: '请提供学生学号' }, { status: 400 })
            }
            if (newPassword.length < 6 || newPassword.length > 64) {
                return NextResponse.json(
                    { error: '重置后的密码长度需在 6 到 64 位之间' },
                    { status: 400 }
                )
            }

            const { salt, hash } = hashPassword(newPassword)
            const existingUser = await findUserByStudentId(studentId)
            if (existingUser) {
                const updated = await updateUserFields({
                    studentId,
                    passwordSalt: salt,
                    passwordHash: hash,
                })
                if (!updated) {
                    return NextResponse.json({ error: '密码重置失败' }, { status: 500 })
                }
                return NextResponse.json({
                    ok: true,
                    studentId,
                    temporaryPassword: newPassword,
                    user: sanitizeUser(updated),
                })
            }

            // If student filled survey but never set a password yet, initialize account directly
            const survey = await findSurveyByStudent(studentId, 'pre')
            if (survey) {
                const created = await upsertUser({
                    studentId: survey.studentId,
                    name: survey.name,
                    className: survey.className,
                    englishTeacher: survey.englishTeacher,
                    teamName: '',
                    passwordSalt: salt,
                    passwordHash: hash,
                })
                return NextResponse.json({
                    ok: true,
                    studentId,
                    temporaryPassword: newPassword,
                    user: sanitizeUser(created.user),
                })
            }

            return NextResponse.json(
                { error: '未找到该学号的账号或前测记录' },
                { status: 404 }
            )
        }

        return NextResponse.json({ error: '不支持的后台操作' }, { status: 400 })
    } catch (error) {
        console.error('Admin POST error:', error)
        return NextResponse.json({ error: '后台操作执行失败' }, { status: 500 })
    }
}
