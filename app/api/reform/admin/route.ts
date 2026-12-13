import { NextRequest, NextResponse } from 'next/server'
import {
    buildScoresCsv,
    buildSurveysCsv,
    getAdminPassword,
    getOverviewStats,
    getTeacherSummaryRows,
    gradeSubmission,
    listSubmissions,
    listSurveys,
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

        const [overview, surveys, submissions, summaryRows] = await Promise.all([
            getOverviewStats(),
            listSurveys('pre'),
            listSubmissions(),
            getTeacherSummaryRows(),
        ])

        // Aggregate teacher & class distributions
        const teacherCounts: Record<string, number> = {}
        const classCounts: Record<string, number> = {}
        for (const s of surveys) {
            teacherCounts[s.englishTeacher] = (teacherCounts[s.englishTeacher] || 0) + 1
            classCounts[s.className] = (classCounts[s.className] || 0) + 1
        }

        return NextResponse.json({
            overview,
            surveys,
            submissions,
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
            return NextResponse.json({ error: '缺少工单记录 ID' }, { status: 400 })
        }

        const updated = await gradeSubmission({
            id,
            score: body.score,
            teacherFeedback: body.teacherFeedback,
            featured: body.featured,
        })

        if (!updated) {
            return NextResponse.json({ error: '未找到该工单记录' }, { status: 404 })
        }

        return NextResponse.json({ ok: true, record: updated })
    } catch (error) {
        console.error('Admin PATCH error:', error)
        return NextResponse.json({ error: '批改保存失败' }, { status: 500 })
    }
}
