import fs from 'fs'
import path from 'path'
import {
    ALL_QUESTION_IDS,
    REFORM_META,
    REFORM_TASKS,
    SURVEY_DIMENSIONS,
} from './reform-config'

export type SurveyPhase = 'pre' | 'post'

export interface SurveyResponseRecord {
    id: string
    phase: SurveyPhase
    studentId: string
    name: string
    className: string
    englishTeacher: string
    answers: Record<string, number> // q1..q15 (1-5)
    dimensionScores: Record<'A' | 'B' | 'C' | 'D' | 'E', number>
    overallScore: number
    openExpectation: string
    openCareerThought: string
    submittedAt: string
    updatedAt: string
}

export interface TaskSubmissionRecord {
    id: string
    taskId: string
    taskCode: string
    taskTitle: string
    studentId: string
    name: string
    className: string
    englishTeacher: string
    rawDraft: string
    promptUsed: string
    finalOutput: string
    reflection: string
    score: number | null
    teacherFeedback: string
    featured: boolean
    submittedAt: string
    updatedAt: string
}

interface ReformStoreData {
    surveys: SurveyResponseRecord[]
    submissions: TaskSubmissionRecord[]
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'reform-store.json')

let memoryStore: ReformStoreData = { surveys: [], submissions: [] }

function getRemoteDbConfig(): { url: string; secret: string } | null {
    const url = process.env.REFORM_DB_URL?.trim().replace(/\/+$/, '')
    const secret = process.env.REFORM_DB_SECRET?.trim()
    if (url && secret) {
        return { url, secret }
    }
    return null
}

async function d1Request<T>(
    method: 'GET' | 'POST' | 'PATCH',
    endpoint: string,
    body?: unknown
): Promise<T> {
    const cfg = getRemoteDbConfig()
    if (!cfg) {
        throw new Error('Cloudflare D1 remote storage is not configured')
    }
    const res = await fetch(`${cfg.url}${endpoint}`, {
        method,
        headers: {
            Authorization: `Bearer ${cfg.secret}`,
            'Content-Type': 'application/json',
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: 'no-store',
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        throw new Error(data.error || `Cloudflare D1 API error (${res.status})`)
    }
    return data as T
}

function readLocalStore(): ReformStoreData {
    try {
        if (fs.existsSync(STORE_PATH)) {
            const raw = fs.readFileSync(STORE_PATH, 'utf-8')
            const parsed = JSON.parse(raw) as Partial<ReformStoreData>
            const data: ReformStoreData = {
                surveys: Array.isArray(parsed.surveys) ? parsed.surveys : [],
                submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
            }
            memoryStore = data
            return data
        }
    } catch {
        // Fallback to memoryStore
    }
    return memoryStore
}

function writeLocalStore(data: ReformStoreData): void {
    memoryStore = data
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true })
        }
        const tmpPath = `${STORE_PATH}.tmp`
        fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8')
        fs.renameSync(tmpPath, STORE_PATH)
    } catch {
        // Ignore on read-only FS
    }
}

export function computeDimensionScores(answers: Record<string, number>) {
    const dimensionScores = {} as Record<'A' | 'B' | 'C' | 'D' | 'E', number>
    let totalSum = 0
    let totalCount = 0

    for (const dim of SURVEY_DIMENSIONS) {
        let sum = 0
        let count = 0
        for (const q of dim.questions) {
            const val = Number(answers[q.id])
            if (val >= 1 && val <= 5) {
                sum += val
                count += 1
                totalSum += val
                totalCount += 1
            }
        }
        dimensionScores[dim.id] = count > 0 ? Number((sum / count).toFixed(2)) : 0
    }

    const overallScore = totalCount > 0 ? Number((totalSum / totalCount).toFixed(2)) : 0
    return { dimensionScores, overallScore }
}

export async function listSurveys(phase?: SurveyPhase): Promise<SurveyResponseRecord[]> {
    if (getRemoteDbConfig()) {
        const q = phase ? `?phase=${encodeURIComponent(phase)}` : ''
        const res = await d1Request<{ items: SurveyResponseRecord[] }>('GET', `/surveys${q}`)
        return res.items || []
    }
    const store = readLocalStore()
    const items = phase ? store.surveys.filter(s => s.phase === phase) : store.surveys
    return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function findSurveyByStudent(
    studentId: string,
    phase: SurveyPhase = 'pre'
): Promise<SurveyResponseRecord | null> {
    const normalized = studentId.trim()
    if (getRemoteDbConfig()) {
        const res = await d1Request<{ items: SurveyResponseRecord[] }>(
            'GET',
            `/surveys?studentId=${encodeURIComponent(normalized)}&phase=${encodeURIComponent(phase)}`
        )
        return res.items?.[0] || null
    }
    const store = readLocalStore()
    return store.surveys.find(s => s.studentId === normalized && s.phase === phase) || null
}

export async function upsertSurvey(input: {
    phase?: SurveyPhase
    studentId: string
    name: string
    className: string
    englishTeacher: string
    answers: Record<string, number>
    openExpectation: string
    openCareerThought: string
}): Promise<{ record: SurveyResponseRecord; isUpdate: boolean }> {
    const phase: SurveyPhase = input.phase === 'post' ? 'post' : 'pre'
    const studentId = input.studentId.trim()
    const now = new Date().toISOString()

    const cleanAnswers: Record<string, number> = {}
    for (const qid of ALL_QUESTION_IDS) {
        const val = Number(input.answers[qid])
        cleanAnswers[qid] = Math.min(5, Math.max(1, Math.round(val || 3)))
    }

    const { dimensionScores, overallScore } = computeDimensionScores(cleanAnswers)
    const payload = {
        id: `srv_${phase}_${studentId}_${Date.now()}`,
        phase,
        studentId,
        name: input.name.trim(),
        className: input.className.trim(),
        englishTeacher: input.englishTeacher.trim(),
        answers: cleanAnswers,
        dimensionScores,
        overallScore,
        openExpectation: input.openExpectation.trim(),
        openCareerThought: input.openCareerThought.trim(),
        submittedAt: now,
        updatedAt: now,
    }

    if (getRemoteDbConfig()) {
        return d1Request<{ record: SurveyResponseRecord; isUpdate: boolean }>(
            'POST',
            '/surveys',
            payload
        )
    }

    const store = readLocalStore()
    const idx = store.surveys.findIndex(s => s.studentId === studentId && s.phase === phase)
    if (idx >= 0) {
        const updated: SurveyResponseRecord = {
            ...store.surveys[idx],
            ...payload,
            id: store.surveys[idx].id,
            submittedAt: store.surveys[idx].submittedAt,
        }
        store.surveys[idx] = updated
        writeLocalStore(store)
        return { record: updated, isUpdate: true }
    }

    store.surveys.push(payload)
    writeLocalStore(store)
    return { record: payload, isUpdate: false }
}

export async function listSubmissions(taskId?: string): Promise<TaskSubmissionRecord[]> {
    if (getRemoteDbConfig()) {
        const q = taskId ? `?taskId=${encodeURIComponent(taskId)}` : ''
        const res = await d1Request<{ items: TaskSubmissionRecord[] }>('GET', `/submissions${q}`)
        return res.items || []
    }
    const store = readLocalStore()
    const items = taskId
        ? store.submissions.filter(s => s.taskId === taskId)
        : store.submissions
    return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function upsertSubmission(input: {
    taskId: string
    studentId: string
    name: string
    className: string
    englishTeacher: string
    rawDraft: string
    promptUsed: string
    finalOutput: string
    reflection: string
}): Promise<{ record: TaskSubmissionRecord; isUpdate: boolean }> {
    const taskMeta = REFORM_TASKS.find(t => t.id === input.taskId)
    if (!taskMeta) {
        throw new Error('无效的工单编号')
    }

    const studentId = input.studentId.trim()
    const now = new Date().toISOString()

    const payload: TaskSubmissionRecord = {
        id: `sub_${input.taskId}_${studentId}_${Date.now()}`,
        taskId: taskMeta.id,
        taskCode: taskMeta.code,
        taskTitle: taskMeta.title,
        studentId,
        name: input.name.trim(),
        className: input.className.trim(),
        englishTeacher: input.englishTeacher.trim(),
        rawDraft: input.rawDraft.trim(),
        promptUsed: input.promptUsed.trim(),
        finalOutput: input.finalOutput.trim(),
        reflection: input.reflection.trim(),
        score: null,
        teacherFeedback: '',
        featured: false,
        submittedAt: now,
        updatedAt: now,
    }

    if (getRemoteDbConfig()) {
        return d1Request<{ record: TaskSubmissionRecord; isUpdate: boolean }>(
            'POST',
            '/submissions',
            payload
        )
    }

    const store = readLocalStore()
    const idx = store.submissions.findIndex(
        s => s.studentId === studentId && s.taskId === input.taskId
    )
    if (idx >= 0) {
        const updated: TaskSubmissionRecord = {
            ...store.submissions[idx],
            name: payload.name,
            className: payload.className,
            englishTeacher: payload.englishTeacher,
            rawDraft: payload.rawDraft,
            promptUsed: payload.promptUsed,
            finalOutput: payload.finalOutput,
            reflection: payload.reflection,
            updatedAt: now,
        }
        store.submissions[idx] = updated
        writeLocalStore(store)
        return { record: updated, isUpdate: true }
    }

    store.submissions.push(payload)
    writeLocalStore(store)
    return { record: payload, isUpdate: false }
}

export async function gradeSubmission(input: {
    id: string
    score?: number | null
    teacherFeedback?: string
    featured?: boolean
}): Promise<TaskSubmissionRecord | null> {
    const normalizedScore =
        input.score === undefined
            ? undefined
            : input.score === null
              ? null
              : Math.min(100, Math.max(0, Math.round(Number(input.score))))

    if (getRemoteDbConfig()) {
        try {
            const res = await d1Request<{ record: TaskSubmissionRecord }>(
                'PATCH',
                '/submissions/grade',
                {
                    id: input.id,
                    score: normalizedScore,
                    teacherFeedback:
                        input.teacherFeedback !== undefined
                            ? input.teacherFeedback.trim()
                            : undefined,
                    featured:
                        input.featured !== undefined ? Boolean(input.featured) : undefined,
                }
            )
            return res.record || null
        } catch {
            return null
        }
    }

    const store = readLocalStore()
    const idx = store.submissions.findIndex(s => s.id === input.id)
    if (idx < 0) return null

    const current = store.submissions[idx]
    const updated: TaskSubmissionRecord = {
        ...current,
        score: normalizedScore === undefined ? current.score : normalizedScore,
        teacherFeedback:
            input.teacherFeedback !== undefined
                ? input.teacherFeedback.trim()
                : current.teacherFeedback,
        featured:
            input.featured !== undefined ? Boolean(input.featured) : current.featured,
        updatedAt: new Date().toISOString(),
    }
    store.submissions[idx] = updated
    writeLocalStore(store)
    return updated
}

export async function getStudentProgress(studentId: string) {
    const sid = studentId.trim()
    let preSurvey: SurveyResponseRecord | null = null
    let postSurvey: SurveyResponseRecord | null = null
    let submissions: TaskSubmissionRecord[] = []

    if (getRemoteDbConfig()) {
        const [srvRes, subRes] = await Promise.all([
            d1Request<{ items: SurveyResponseRecord[] }>(
                'GET',
                `/surveys?studentId=${encodeURIComponent(sid)}`
            ),
            d1Request<{ items: TaskSubmissionRecord[] }>(
                'GET',
                `/submissions?studentId=${encodeURIComponent(sid)}`
            ),
        ])
        preSurvey = (srvRes.items || []).find(s => s.phase === 'pre') || null
        postSurvey = (srvRes.items || []).find(s => s.phase === 'post') || null
        submissions = subRes.items || []
    } else {
        const store = readLocalStore()
        preSurvey = store.surveys.find(s => s.studentId === sid && s.phase === 'pre') || null
        postSurvey = store.surveys.find(s => s.studentId === sid && s.phase === 'post') || null
        submissions = store.submissions
            .filter(s => s.studentId === sid)
            .sort((a, b) => a.taskId.localeCompare(b.taskId))
    }

    const completedTaskCount = submissions.length
    const scoredList = submissions.filter(s => typeof s.score === 'number')
    const avgScore =
        scoredList.length > 0
            ? Number(
                  (
                      scoredList.reduce((acc, cur) => acc + (cur.score || 0), 0) /
                      scoredList.length
                  ).toFixed(1)
              )
            : null

    const bonusPoints = Math.min(
        15,
        (preSurvey ? 2 : 0) +
            completedTaskCount * 3 +
            submissions.filter(s => s.featured).length * 2
    )

    const profile = preSurvey || submissions[0] || null

    return {
        found: Boolean(profile),
        studentId: sid,
        name: profile?.name || '',
        className: profile?.className || '',
        englishTeacher: profile?.englishTeacher || '',
        preSurveyDone: Boolean(preSurvey),
        postSurveyDone: Boolean(postSurvey),
        preSurvey,
        submissions,
        completedTaskCount,
        totalTasks: REFORM_TASKS.length,
        avgScore,
        bonusPoints,
    }
}

export async function getOverviewStats() {
    const [preSurveys, submissions] = await Promise.all([
        listSurveys('pre'),
        listSubmissions(),
    ])
    const dimAverages = {} as Record<'A' | 'B' | 'C' | 'D' | 'E', number>

    for (const dim of SURVEY_DIMENSIONS) {
        if (preSurveys.length === 0) {
            dimAverages[dim.id] = 0
        } else {
            const sum = preSurveys.reduce(
                (acc, s) => acc + (s.dimensionScores?.[dim.id] || 0),
                0
            )
            dimAverages[dim.id] = Number((sum / preSurveys.length).toFixed(2))
        }
    }

    const featuredSubmissions = submissions
        .filter(s => s.featured)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6)

    const uniqueStudents = new Set<string>([
        ...preSurveys.map(s => s.studentId),
        ...submissions.map(s => s.studentId),
    ])

    return {
        recruitedCount: REFORM_META.recruitedCount,
        preSurveyCount: preSurveys.length,
        submissionCount: submissions.length,
        activeStudentCount: uniqueStudents.size,
        dimAverages,
        featuredSubmissions,
        storageMode: getRemoteDbConfig() ? 'cloudflare-d1' : 'local-json',
    }
}

export interface StudentScoreRow {
    studentId: string
    name: string
    className: string
    englishTeacher: string
    preSurveyDone: boolean
    overallBaseline: number | null
    taskCount: number
    avgTaskScore: number | null
    featuredCount: number
    suggestedBonus: number
}

export async function getTeacherSummaryRows(teacherFilter?: string): Promise<StudentScoreRow[]> {
    const [preSurveys, submissions] = await Promise.all([
        listSurveys('pre'),
        listSubmissions(),
    ])
    const map = new Map<string, StudentScoreRow>()

    for (const s of preSurveys) {
        map.set(s.studentId, {
            studentId: s.studentId,
            name: s.name,
            className: s.className,
            englishTeacher: s.englishTeacher,
            preSurveyDone: true,
            overallBaseline: s.overallScore,
            taskCount: 0,
            avgTaskScore: null,
            featuredCount: 0,
            suggestedBonus: 2,
        })
    }

    const scoresByStudent = new Map<string, number[]>()
    for (const sub of submissions) {
        if (!map.has(sub.studentId)) {
            map.set(sub.studentId, {
                studentId: sub.studentId,
                name: sub.name,
                className: sub.className,
                englishTeacher: sub.englishTeacher,
                preSurveyDone: false,
                overallBaseline: null,
                taskCount: 0,
                avgTaskScore: null,
                featuredCount: 0,
                suggestedBonus: 0,
            })
        }
        const row = map.get(sub.studentId)!
        row.taskCount += 1
        if (sub.featured) row.featuredCount += 1
        if (typeof sub.score === 'number') {
            const arr = scoresByStudent.get(sub.studentId) || []
            arr.push(sub.score)
            scoresByStudent.set(sub.studentId, arr)
        }
    }

    const rows = Array.from(map.values()).map(row => {
        const sc = scoresByStudent.get(row.studentId) || []
        const avgTaskScore =
            sc.length > 0
                ? Number((sc.reduce((a, b) => a + b, 0) / sc.length).toFixed(1))
                : null
        const suggestedBonus = Math.min(
            15,
            (row.preSurveyDone ? 2 : 0) + row.taskCount * 3 + row.featuredCount * 2
        )
        return { ...row, avgTaskScore, suggestedBonus }
    })

    const filtered = teacherFilter
        ? rows.filter(r => r.englishTeacher.includes(teacherFilter.trim()))
        : rows

    return filtered.sort(
        (a, b) =>
            a.englishTeacher.localeCompare(b.englishTeacher, 'zh-CN') ||
            a.className.localeCompare(b.className, 'zh-CN') ||
            a.studentId.localeCompare(b.studentId)
    )
}

function escapeCsvCell(value: unknown): string {
    const str = value === null || value === undefined ? '' : String(value)
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`
    }
    return str
}

export async function buildSurveysCsv(): Promise<string> {
    const surveys = await listSurveys('pre')
    const headers = [
        '阶段',
        '学号',
        '姓名',
        '班级',
        '任课英语老师',
        ...ALL_QUESTION_IDS.map(q => q.toUpperCase()),
        '维度A_汝瓷英语均分',
        '维度B_外贸实务均分',
        '维度C_心理自信均分',
        '维度D_AI协同均分',
        '维度E_就业规划均分',
        '综合基线均分',
        '开放题1_期待与困扰',
        '开放题2_就业思考',
        '提交时间',
    ]

    const lines = [headers.map(escapeCsvCell).join(',')]
    for (const s of surveys) {
        const row = [
            s.phase === 'pre' ? '前测' : '后测',
            s.studentId,
            s.name,
            s.className,
            s.englishTeacher,
            ...ALL_QUESTION_IDS.map(q => s.answers[q] ?? ''),
            s.dimensionScores.A,
            s.dimensionScores.B,
            s.dimensionScores.C,
            s.dimensionScores.D,
            s.dimensionScores.E,
            s.overallScore,
            s.openExpectation,
            s.openCareerThought,
            s.updatedAt,
        ]
        lines.push(row.map(escapeCsvCell).join(','))
    }

    return '\uFEFF' + lines.join('\r\n')
}

export async function buildScoresCsv(teacherFilter?: string): Promise<string> {
    const rows = await getTeacherSummaryRows(teacherFilter)
    const headers = [
        '任课英语老师',
        '班级',
        '学号',
        '姓名',
        '完成前测问卷',
        '前测综合均分',
        '已交工单数',
        '工单平均分',
        '优秀案例入选次数',
        '建议平时分加分(满分15)',
    ]
    const lines = [headers.map(escapeCsvCell).join(',')]
    for (const r of rows) {
        lines.push(
            [
                r.englishTeacher,
                r.className,
                r.studentId,
                r.name,
                r.preSurveyDone ? '已完成' : '未完成',
                r.overallBaseline ?? '',
                r.taskCount,
                r.avgTaskScore ?? '待评',
                r.featuredCount,
                r.suggestedBonus,
            ]
                .map(escapeCsvCell)
                .join(',')
        )
    }
    return '\uFEFF' + lines.join('\r\n')
}

export function getAdminPassword(): string {
    return process.env.REFORM_ADMIN_PASSWORD || 'ruware2026'
}
