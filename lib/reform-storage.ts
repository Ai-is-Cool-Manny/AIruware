import fs from 'fs'
import path from 'path'
import {
    ALL_QUESTION_IDS,
    REFORM_TASKS,
    SURVEY_DIMENSIONS,
    type ShowcaseCategory,
} from './reform-config'

export type SurveyPhase = 'pre' | 'post'

export interface SurveyResponseRecord {
    id: string
    phase: SurveyPhase
    studentId: string
    name: string
    className: string
    englishTeacher: string
    answers: Record<string, number>
    dimensionScores: Record<'A' | 'B' | 'C' | 'D' | 'E', number>
    overallScore: number
    openExpectation: string
    openCareerThought: string
    submittedAt: string
    updatedAt: string
}

export interface StudentUserRecord {
    studentId: string
    name: string
    className: string
    englishTeacher: string
    teamName: string
    passwordSalt: string
    passwordHash: string
    createdAt: string
    updatedAt: string
}

export type PublicStudentUser = Omit<StudentUserRecord, 'passwordSalt' | 'passwordHash'>

export interface WorkImageItem {
    url: string
    caption: string
    filename: string
}

export interface WorkAttachmentItem {
    url: string
    filename: string
    size: number
}

export interface StudentWorkRecord {
    id: string
    studentId: string
    authorName: string
    className: string
    englishTeacher: string
    isGroup: boolean
    teamName: string
    members: string
    category: ShowcaseCategory
    title: string
    summary: string
    reflection: string
    videoUrl: string
    socialPlatform: string
    location: string
    findings: string[]
    promptSnippet: string
    englishHighlight: string
    competitionName: string
    images: WorkImageItem[]
    attachments: WorkAttachmentItem[]
    score: number | null
    teacherFeedback: string
    published: boolean
    createdAt: string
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
    users: StudentUserRecord[]
    works: StudentWorkRecord[]
    submissions: TaskSubmissionRecord[]
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'reform-store.json')

let memoryStore: ReformStoreData = { surveys: [], users: [], works: [], submissions: [] }

export function sanitizeUser(user: StudentUserRecord): PublicStudentUser {
    const { passwordSalt: _s, passwordHash: _h, ...pub } = user
    void _s
    void _h
    return pub
}

function getRemoteDbConfig(): { url: string; secret: string } | null {
    const url = process.env.REFORM_DB_URL?.trim().replace(/\/+$/, '')
    const secret = process.env.REFORM_DB_SECRET?.trim()
    if (url && secret) {
        return { url, secret }
    }
    return null
}

async function d1Request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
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
                users: Array.isArray(parsed.users) ? parsed.users : [],
                works: Array.isArray(parsed.works) ? parsed.works : [],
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

// ==================== SURVEYS ====================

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
    const payload: SurveyResponseRecord = {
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

// ==================== STUDENT USERS ====================

export async function findUserByStudentId(studentId: string): Promise<StudentUserRecord | null> {
    const sid = studentId.trim()
    if (getRemoteDbConfig()) {
        const res = await d1Request<{ user: StudentUserRecord | null }>(
            'GET',
            `/users?studentId=${encodeURIComponent(sid)}`
        )
        return res.user || null
    }
    const store = readLocalStore()
    return store.users.find(u => u.studentId === sid) || null
}

export async function listUsers(): Promise<PublicStudentUser[]> {
    if (getRemoteDbConfig()) {
        const res = await d1Request<{ items: StudentUserRecord[] }>('GET', '/users')
        return (res.items || []).map(sanitizeUser)
    }
    const store = readLocalStore()
    return [...store.users]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(sanitizeUser)
}

export async function upsertUser(input: {
    studentId: string
    name: string
    className: string
    englishTeacher: string
    teamName?: string
    passwordSalt: string
    passwordHash: string
}): Promise<{ user: StudentUserRecord; isUpdate: boolean }> {
    const now = new Date().toISOString()
    const payload = {
        studentId: input.studentId.trim(),
        name: input.name.trim(),
        className: input.className.trim(),
        englishTeacher: input.englishTeacher.trim(),
        teamName: (input.teamName || '').trim(),
        passwordSalt: input.passwordSalt,
        passwordHash: input.passwordHash,
        createdAt: now,
        updatedAt: now,
    }

    if (getRemoteDbConfig()) {
        return d1Request<{ user: StudentUserRecord; isUpdate: boolean }>('POST', '/users', payload)
    }

    const store = readLocalStore()
    const idx = store.users.findIndex(u => u.studentId === payload.studentId)
    if (idx >= 0) {
        const updated: StudentUserRecord = {
            ...store.users[idx],
            ...payload,
            teamName: payload.teamName || store.users[idx].teamName,
            createdAt: store.users[idx].createdAt,
        }
        store.users[idx] = updated
        writeLocalStore(store)
        return { user: updated, isUpdate: true }
    }

    store.users.push(payload)
    writeLocalStore(store)
    return { user: payload, isUpdate: false }
}

export async function updateUserFields(input: {
    studentId: string
    name?: string
    className?: string
    englishTeacher?: string
    teamName?: string
    passwordSalt?: string
    passwordHash?: string
}): Promise<StudentUserRecord | null> {
    if (getRemoteDbConfig()) {
        try {
            const res = await d1Request<{ user: StudentUserRecord }>('PATCH', '/users', input)
            return res.user || null
        } catch {
            return null
        }
    }

    const store = readLocalStore()
    const idx = store.users.findIndex(u => u.studentId === input.studentId.trim())
    if (idx < 0) return null
    const cur = store.users[idx]
    const updated: StudentUserRecord = {
        ...cur,
        name: input.name !== undefined ? input.name.trim() : cur.name,
        className: input.className !== undefined ? input.className.trim() : cur.className,
        englishTeacher:
            input.englishTeacher !== undefined ? input.englishTeacher.trim() : cur.englishTeacher,
        teamName: input.teamName !== undefined ? input.teamName.trim() : cur.teamName,
        passwordSalt: input.passwordSalt !== undefined ? input.passwordSalt : cur.passwordSalt,
        passwordHash: input.passwordHash !== undefined ? input.passwordHash : cur.passwordHash,
        updatedAt: new Date().toISOString(),
    }
    store.users[idx] = updated
    writeLocalStore(store)
    return updated
}

// ==================== STUDENT WORKS ====================

export async function listWorks(filter?: {
    studentId?: string
    publishedOnly?: boolean
    category?: ShowcaseCategory
}): Promise<StudentWorkRecord[]> {
    if (getRemoteDbConfig()) {
        const params = new URLSearchParams()
        if (filter?.publishedOnly) params.set('published', '1')
        if (filter?.studentId) params.set('studentId', filter.studentId.trim())
        if (filter?.category) params.set('category', filter.category)
        const qs = params.toString() ? `?${params.toString()}` : ''
        const res = await d1Request<{ items: StudentWorkRecord[] }>('GET', `/works${qs}`)
        return res.items || []
    }

    const store = readLocalStore()
    let items = [...store.works]
    if (filter?.publishedOnly) items = items.filter(w => w.published)
    if (filter?.studentId) items = items.filter(w => w.studentId === filter.studentId!.trim())
    if (filter?.category) items = items.filter(w => w.category === filter.category)
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function findWorkById(id: string): Promise<StudentWorkRecord | null> {
    if (getRemoteDbConfig()) {
        const res = await d1Request<{ item: StudentWorkRecord | null }>(
            'GET',
            `/works?id=${encodeURIComponent(id)}`
        )
        return res.item || null
    }
    const store = readLocalStore()
    return store.works.find(w => w.id === id) || null
}

export async function createWork(input: {
    studentId: string
    authorName: string
    className: string
    englishTeacher: string
    isGroup: boolean
    teamName: string
    members: string
    category: ShowcaseCategory
    title: string
    summary: string
    reflection: string
    videoUrl: string
    socialPlatform: string
    location: string
    findings: string[]
    promptSnippet: string
    englishHighlight: string
    competitionName: string
    images: WorkImageItem[]
    attachments: WorkAttachmentItem[]
}): Promise<StudentWorkRecord> {
    const now = new Date().toISOString()
    const record: StudentWorkRecord = {
        id: `wrk_${input.category}_${input.studentId}_${Date.now()}`,
        studentId: input.studentId.trim(),
        authorName: input.authorName.trim(),
        className: input.className.trim(),
        englishTeacher: input.englishTeacher.trim(),
        isGroup: Boolean(input.isGroup),
        teamName: input.teamName.trim(),
        members: input.members.trim(),
        category: input.category,
        title: input.title.trim(),
        summary: input.summary.trim(),
        reflection: input.reflection.trim(),
        videoUrl: input.videoUrl.trim(),
        socialPlatform: input.socialPlatform.trim(),
        location: input.location.trim(),
        findings: input.findings.map(f => f.trim()).filter(Boolean),
        promptSnippet: input.promptSnippet.trim(),
        englishHighlight: input.englishHighlight.trim(),
        competitionName: input.competitionName.trim(),
        images: input.images.slice(0, 6),
        attachments: input.attachments.slice(0, 4),
        score: null,
        teacherFeedback: '',
        published: false,
        createdAt: now,
        updatedAt: now,
    }

    if (getRemoteDbConfig()) {
        const res = await d1Request<{ item: StudentWorkRecord }>('POST', '/works', record)
        return res.item
    }

    const store = readLocalStore()
    store.works.push(record)
    writeLocalStore(store)
    return record
}

export async function updateWorkByOwner(
    id: string,
    studentId: string,
    patch: Partial<
        Pick<
            StudentWorkRecord,
            | 'isGroup'
            | 'teamName'
            | 'members'
            | 'category'
            | 'title'
            | 'summary'
            | 'reflection'
            | 'videoUrl'
            | 'socialPlatform'
            | 'location'
            | 'findings'
            | 'promptSnippet'
            | 'englishHighlight'
            | 'competitionName'
            | 'images'
            | 'attachments'
        >
    >
): Promise<StudentWorkRecord | null> {
    const existing = await findWorkById(id)
    if (!existing || existing.studentId !== studentId.trim()) return null

    if (getRemoteDbConfig()) {
        const res = await d1Request<{ item: StudentWorkRecord }>('PATCH', '/works', {
            id,
            ...patch,
        })
        return res.item
    }

    const store = readLocalStore()
    const idx = store.works.findIndex(w => w.id === id)
    if (idx < 0) return null
    const updated: StudentWorkRecord = {
        ...store.works[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
    }
    store.works[idx] = updated
    writeLocalStore(store)
    return updated
}

export async function deleteWorkByOwner(id: string, studentId: string): Promise<boolean> {
    const existing = await findWorkById(id)
    if (!existing || existing.studentId !== studentId.trim()) return false

    if (getRemoteDbConfig()) {
        await d1Request<{ ok: boolean }>('DELETE', `/works?id=${encodeURIComponent(id)}`)
        return true
    }

    const store = readLocalStore()
    store.works = store.works.filter(w => w.id !== id)
    writeLocalStore(store)
    return true
}

export async function gradeWork(input: {
    id: string
    score?: number | null
    teacherFeedback?: string
    published?: boolean
}): Promise<StudentWorkRecord | null> {
    const normalizedScore =
        input.score === undefined
            ? undefined
            : input.score === null
              ? null
              : Math.min(100, Math.max(0, Math.round(Number(input.score))))

    if (getRemoteDbConfig()) {
        try {
            const res = await d1Request<{ item: StudentWorkRecord }>('PATCH', '/works/grade', {
                id: input.id,
                score: normalizedScore,
                teacherFeedback:
                    input.teacherFeedback !== undefined
                        ? input.teacherFeedback.trim()
                        : undefined,
                published: input.published !== undefined ? Boolean(input.published) : undefined,
            })
            return res.item || null
        } catch {
            return null
        }
    }

    const store = readLocalStore()
    const idx = store.works.findIndex(w => w.id === input.id)
    if (idx < 0) return null
    const cur = store.works[idx]
    const updated: StudentWorkRecord = {
        ...cur,
        score: normalizedScore === undefined ? cur.score : normalizedScore,
        teacherFeedback:
            input.teacherFeedback !== undefined ? input.teacherFeedback.trim() : cur.teacherFeedback,
        published: input.published !== undefined ? Boolean(input.published) : cur.published,
        updatedAt: new Date().toISOString(),
    }
    store.works[idx] = updated
    writeLocalStore(store)
    return updated
}

// ==================== LEGACY SUBMISSIONS COMPAT ====================

export async function listSubmissions(taskId?: string): Promise<TaskSubmissionRecord[]> {
    if (getRemoteDbConfig()) {
        const res = await d1Request<{ items: TaskSubmissionRecord[] }>('GET', '/submissions')
        const all = res.items || []
        return taskId ? all.filter(s => s.taskId === taskId) : all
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
    if (!taskMeta) throw new Error('无效的任务编号')
    const store = readLocalStore()
    const now = new Date().toISOString()
    const record: TaskSubmissionRecord = {
        id: `sub_${input.taskId}_${input.studentId.trim()}_${Date.now()}`,
        taskId: taskMeta.id,
        taskCode: taskMeta.code,
        taskTitle: taskMeta.title,
        studentId: input.studentId.trim(),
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
    store.submissions.push(record)
    writeLocalStore(store)
    return { record, isUpdate: false }
}

export async function gradeSubmission(input: {
    id: string
    score?: number | null
    teacherFeedback?: string
    featured?: boolean
}): Promise<TaskSubmissionRecord | null> {
    const store = readLocalStore()
    const idx = store.submissions.findIndex(s => s.id === input.id)
    if (idx < 0) return null
    const cur = store.submissions[idx]
    const updated: TaskSubmissionRecord = {
        ...cur,
        score: input.score === undefined ? cur.score : input.score,
        teacherFeedback:
            input.teacherFeedback !== undefined ? input.teacherFeedback.trim() : cur.teacherFeedback,
        featured: input.featured !== undefined ? Boolean(input.featured) : cur.featured,
        updatedAt: new Date().toISOString(),
    }
    store.submissions[idx] = updated
    writeLocalStore(store)
    return updated
}

export async function getStudentProgress(studentId: string) {
    const sid = studentId.trim()
    const [preSurvey, postSurvey, works, user] = await Promise.all([
        findSurveyByStudent(sid, 'pre'),
        findSurveyByStudent(sid, 'post'),
        listWorks({ studentId: sid }),
        findUserByStudentId(sid),
    ])

    const scoredList = works.filter(w => typeof w.score === 'number')
    const avgScore =
        scoredList.length > 0
            ? Number(
                  (
                      scoredList.reduce((acc, cur) => acc + (cur.score || 0), 0) /
                      scoredList.length
                  ).toFixed(1)
              )
            : null

    const publishedCount = works.filter(w => w.published).length
    const bonusPoints = Math.min(
        15,
        (preSurvey ? 2 : 0) + works.length * 3 + publishedCount * 2
    )

    const profile = user || preSurvey || works[0] || null

    return {
        found: Boolean(profile),
        studentId: sid,
        name: user?.name || preSurvey?.name || works[0]?.authorName || '',
        className: user?.className || preSurvey?.className || works[0]?.className || '',
        englishTeacher:
            user?.englishTeacher || preSurvey?.englishTeacher || works[0]?.englishTeacher || '',
        teamName: user?.teamName || works[0]?.teamName || '',
        preSurveyDone: Boolean(preSurvey),
        postSurveyDone: Boolean(postSurvey),
        preSurvey,
        works,
        completedTaskCount: works.length,
        publishedCount,
        totalTasks: REFORM_TASKS.length,
        avgScore,
        bonusPoints,
    }
}

// ==================== OVERVIEW & ADMIN ANALYTICS ====================

export async function getOverviewStats() {
    const [preSurveys, works, users] = await Promise.all([
        listSurveys('pre'),
        listWorks(),
        listUsers(),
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

    const publishedWorks = works
        .filter(w => w.published)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

    const uniqueStudents = new Set<string>([
        ...preSurveys.map(s => s.studentId),
        ...works.map(w => w.studentId),
        ...users.map(u => u.studentId),
    ])

    return {
        preSurveyCount: preSurveys.length,
        userCount: users.length,
        workCount: works.length,
        publishedWorkCount: publishedWorks.length,
        submissionCount: works.length,
        activeStudentCount: uniqueStudents.size,
        dimAverages,
        publishedWorks,
        storageMode: getRemoteDbConfig() ? 'cloudflare-d1' : 'local-json',
    }
}

export interface StudentScoreRow {
    studentId: string
    name: string
    className: string
    englishTeacher: string
    teamName: string
    hasAccount: boolean
    preSurveyDone: boolean
    overallBaseline: number | null
    taskCount: number
    avgTaskScore: number | null
    featuredCount: number
    suggestedBonus: number
}

export async function getTeacherSummaryRows(teacherFilter?: string): Promise<StudentScoreRow[]> {
    const [preSurveys, works, users] = await Promise.all([
        listSurveys('pre'),
        listWorks(),
        listUsers(),
    ])
    const map = new Map<string, StudentScoreRow>()

    for (const u of users) {
        map.set(u.studentId, {
            studentId: u.studentId,
            name: u.name,
            className: u.className,
            englishTeacher: u.englishTeacher,
            teamName: u.teamName || '',
            hasAccount: true,
            preSurveyDone: false,
            overallBaseline: null,
            taskCount: 0,
            avgTaskScore: null,
            featuredCount: 0,
            suggestedBonus: 0,
        })
    }

    for (const s of preSurveys) {
        const prev = map.get(s.studentId)
        if (prev) {
            prev.preSurveyDone = true
            prev.overallBaseline = s.overallScore
        } else {
            map.set(s.studentId, {
                studentId: s.studentId,
                name: s.name,
                className: s.className,
                englishTeacher: s.englishTeacher,
                teamName: '',
                hasAccount: false,
                preSurveyDone: true,
                overallBaseline: s.overallScore,
                taskCount: 0,
                avgTaskScore: null,
                featuredCount: 0,
                suggestedBonus: 2,
            })
        }
    }

    const scoresByStudent = new Map<string, number[]>()
    for (const w of works) {
        if (!map.has(w.studentId)) {
            map.set(w.studentId, {
                studentId: w.studentId,
                name: w.authorName,
                className: w.className,
                englishTeacher: w.englishTeacher,
                teamName: w.teamName || '',
                hasAccount: false,
                preSurveyDone: false,
                overallBaseline: null,
                taskCount: 0,
                avgTaskScore: null,
                featuredCount: 0,
                suggestedBonus: 0,
            })
        }
        const row = map.get(w.studentId)!
        row.taskCount += 1
        if (w.teamName && !row.teamName) row.teamName = w.teamName
        if (w.published) row.featuredCount += 1
        if (typeof w.score === 'number') {
            const arr = scoresByStudent.get(w.studentId) || []
            arr.push(w.score)
            scoresByStudent.set(w.studentId, arr)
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
        '维度A_汝瓷英文认知',
        '维度B_社媒与外贸认知',
        '维度C_AI赋能创作',
        '维度D_学习自信与协作',
        '维度E_职规与就业思考',
        '综合基线均分',
        '开放题1_实践期待与困扰',
        '开放题2_实习就业思考',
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

export async function buildWorksCsv(categoryFilter?: string): Promise<string> {
    const allWorks = await listWorks()
    const works =
        categoryFilter && categoryFilter !== 'all'
            ? allWorks.filter(w => w.category === categoryFilter)
            : allWorks

    const catName: Record<string, string> = {
        video: '英文短视频·社媒运营',
        research: '企业实地调研',
        'ai-work': 'AI作品与汝瓷宣讲',
        competition: '职规赛与赛事风采',
    }

    const headers = [
        '作品ID',
        '分类',
        '提交方式',
        '小组名称',
        '组员名单',
        '提交人学号',
        '提交人姓名',
        '班级',
        '任课英语老师',
        '作品标题',
        '内容简介',
        '学生感悟',
        '视频外链',
        '社媒账号/平台',
        '调研地点',
        '调研发现',
        'AI提示词',
        '英文高光摘录',
        '对接赛事',
        '图片链接',
        '附件下载链接',
        '评分',
        '导师评语',
        '是否已上墙',
        '更新时间',
    ]
    const lines = [headers.map(escapeCsvCell).join(',')]
    for (const w of works) {
        lines.push(
            [
                w.id,
                catName[w.category] || w.category,
                w.isGroup ? '小组提交' : '个人提交',
                w.teamName,
                w.members,
                w.studentId,
                w.authorName,
                w.className,
                w.englishTeacher,
                w.title,
                w.summary,
                w.reflection,
                w.videoUrl,
                w.socialPlatform,
                w.location,
                w.findings.join('；'),
                w.promptSnippet,
                w.englishHighlight,
                w.competitionName,
                w.images.map(i => i.url).join(' | '),
                w.attachments.map(a => `${a.filename}: ${a.url}`).join(' | '),
                w.score ?? '待评',
                w.teacherFeedback,
                w.published ? '已上墙' : '未上墙',
                w.updatedAt,
            ]
                .map(escapeCsvCell)
                .join(',')
        )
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
        '所属小组',
        '已开通账号',
        '完成前测问卷',
        '前测综合均分',
        '已交作品数',
        '作品平均分',
        '精选上墙数',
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
                r.teamName,
                r.hasAccount ? '是' : '否',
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
