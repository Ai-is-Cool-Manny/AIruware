import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

type AssistantMode = 'polish' | 'translate' | 'roleplay' | 'qa'

const UNIT_TOPICS: Record<number, string> = {
    1: 'Unit 1: Introduction to Ru Ware (汝瓷简介 - 历史起源、宋代五大名窑、天青色与冰裂纹)',
    2: 'Unit 2: The Art of Ru Ware Glaze (汝瓷釉色艺术 - 玛瑙入釉、天青色、开片纹理)',
    3: 'Unit 3: Ru Ware Craftsmanship (汝瓷工艺 - 练泥、拉坯、修坯、施釉、满釉支烧与芝麻钉)',
    4: 'Unit 4: Ru Ware Forms and Decoration (汝瓷造型与装饰 - 莲花式温碗、水仙盆、弦纹尊、极简美学)',
    5: 'Unit 5: Ru Ware Design and Innovation (汝瓷设计与创新 - 人体工程学、现代茶具、文创设计)',
    6: 'Unit 6: Ru Ware Manufacturing and Smart Production (汝瓷制造与智能生产 - 智能窑温控制、3D打印、质检)',
    7: 'Unit 7: Marketing and International Trade of Ru Ware (汝瓷市场营销与国际贸易 - 品牌出海、跨境电商、防震包装)',
    8: 'Unit 8: Appreciation and Collection of Ru Ware (汝瓷鉴赏与收藏 - 传世来源、包浆、拍卖鉴真)',
    9: 'Unit 9: Ru Ware Culture and Cross-Cultural Communication (汝瓷文化与跨文化交流 - 非遗技艺、国际展览、文明互鉴)',
    10: 'Unit 10: Ru Ware Restoration and Conservation (汝瓷修复与保护 - 无损检测、可逆性原则、恒温恒湿)',
}

function extractJsonObject(raw: string): Record<string, unknown> {
    const cleaned = raw
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim()
    try {
        return JSON.parse(cleaned)
    } catch {
        const match = cleaned.match(/\{[\s\S]*\}/)
        if (match) {
            return JSON.parse(match[0])
        }
        throw new Error('AI 返回格式解析失败，请重试')
    }
}

function buildSystemPrompt(mode: AssistantMode, unit: number): string {
    const unitContext =
        unit && UNIT_TOPICS[unit]
            ? `\nCurrent Learning Unit Context: ${UNIT_TOPICS[unit]}. Prioritize vocabulary and cultural points from this unit.`
            : ''

    if (mode === 'translate') {
        return `You are an expert Chinese-to-English translation tutor specializing in Ru Ware (汝瓷) and Chinese ceramics.${unitContext}
Translate or evaluate the user's Chinese/English text into natural, idiomatic English suitable for museums or international cultural exchange.
Return ONLY a valid JSON object (no markdown fences):
{
  "improvedSentence": "Natural, idiomatic English translation",
  "explanation": "Detailed explanation in Chinese of translation choices and tone",
  "grammarPoints": ["Key sentence structure or grammar tip in Chinese"],
  "vocabularyTips": ["Key Ru Ware / ceramic vocabulary tip in Chinese"]
}`
    }

    if (mode === 'roleplay') {
        return `You are a curious, polite foreign museum visitor talking to a Chinese Ru Ware museum guide (the user).${unitContext}
Respond to the user's message in natural conversational English (2-3 sentences), ask a follow-up question about Ru Ware, AND give brief constructive feedback in Chinese on how the user can express their previous reply even better.
Return ONLY a valid JSON object (no markdown fences):
{
  "improvedSentence": "Your English reply + follow-up question as the foreign museum visitor",
  "explanation": "给导览员（用户）的英文表达点评与地道替代表达（用中文说明）",
  "grammarPoints": ["Optional grammar tip from user's reply"],
  "vocabularyTips": ["Useful ceramic/museum phrase to use next"]
}`
    }

    if (mode === 'qa') {
        return `You are an expert Ru Ware (汝瓷) English teacher.${unitContext}
Answer the student's question about Ru Ware English vocabulary, grammar, translation, or ceramic culture clearly.
Return ONLY a valid JSON object (no markdown fences):
{
  "improvedSentence": "A concise key English takeaway or example sentence",
  "explanation": "Clear, thorough answer in Chinese",
  "grammarPoints": ["Related usage or grammar point"],
  "vocabularyTips": ["Related Ru Ware English terms with Chinese meanings"]
}`
    }

    // Default: polish
    return `You are an expert English language tutor specializing in helping Chinese students improve their English expressions, particularly in the context of Chinese ceramics and Ru ware (汝瓷).${unitContext}

Your task is to:
1. Analyze the student's English sentence
2. Provide a more natural, idiomatic version if needed
3. Explain why your version is better (in Chinese)
4. Highlight any grammar points that need attention (in Chinese)
5. Suggest vocabulary improvements (in Chinese)

Return ONLY a valid JSON object (no markdown fences) with the following structure:
{
  "improvedSentence": "The improved English sentence",
  "explanation": "Detailed explanation in Chinese of why this is better",
  "grammarPoints": ["Grammar point 1", "Grammar point 2"],
  "vocabularyTips": ["Vocabulary tip 1", "Vocabulary tip 2"]
}`
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const sentence = body?.sentence
        const mode: AssistantMode = ['polish', 'translate', 'roleplay', 'qa'].includes(body?.mode)
            ? body.mode
            : 'polish'
        const unit = Number(body?.unit) || 0
        const history: { role: 'user' | 'assistant'; content: string }[] = Array.isArray(body?.history)
            ? body.history.slice(-6)
            : []

        if (!sentence || typeof sentence !== 'string') {
            return NextResponse.json(
                { error: 'Invalid input: sentence is required' },
                { status: 400 }
            )
        }

        const apiKey = process.env.OPENAI_API_KEY
        if (!apiKey) {
            return NextResponse.json(
                {
                    error: 'API key not configured. Please set OPENAI_API_KEY in your environment variables.',
                    improvedSentence: sentence,
                    explanation: '请在环境变量或 .env.local 文件中配置 OPENAI_API_KEY。',
                },
                { status: 503 }
            )
        }

        const baseURL =
            process.env.OPENAI_BASE_URL || 'https://discovery-api.intern-ai.org.cn/v1'
        const model = process.env.OPENAI_MODEL || 'qwen3.8-27b'

        const openai = new OpenAI({
            apiKey,
            baseURL,
        })

        const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
            {
                role: 'system',
                content: buildSystemPrompt(mode, unit),
            },
            ...history.map(m => ({
                role: m.role,
                content: m.content,
            })),
            {
                role: 'user',
                content: sentence,
            },
        ]

        const completion = await openai.chat.completions.create({
            model,
            messages,
            temperature: 0.7,
            max_tokens: 1500,
        })

        const responseContent = completion.choices[0]?.message?.content
        if (!responseContent) {
            throw new Error('No response from AI model')
        }

        const parsedResponse = extractJsonObject(responseContent)

        return NextResponse.json({
            improvedSentence:
                (parsedResponse.improvedSentence as string) || sentence,
            explanation: (parsedResponse.explanation as string) || '无法生成解释',
            grammarPoints: Array.isArray(parsedResponse.grammarPoints)
                ? parsedResponse.grammarPoints
                : [],
            vocabularyTips: Array.isArray(parsedResponse.vocabularyTips)
                ? parsedResponse.vocabularyTips
                : [],
        })
    } catch (error) {
        console.error('Error in assistant API:', error)

        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        )
    }
}
